"""
spell_router.py - FastAPI router for spell session management.

Provides the required spell API endpoints for session lifecycle and frame processing.
"""

from fastapi import APIRouter, UploadFile, File, Form, Body
from fastapi.responses import JSONResponse
import asyncio
import collections
import time
import hashlib
import numpy as np
import cv2

from translator_model_loader import extract_keypoints, predict_realtime_sequence

router = APIRouter()

SEQUENCE_LENGTH = 30

sessions = collections.defaultdict(lambda: {
    'sequence': collections.deque(maxlen=SEQUENCE_LENGTH),
    'sentence': [],
    'current_label': '',
    'current_confidence': 0.0,
    'last_prediction_time': 0.0,
    'running': False,
    'message': 'Ready'
})

session_locks = collections.defaultdict(asyncio.Lock)

CONFIDENCE_THRESHOLD = 0.80


def _reset_spell_session(session_id: str):
    session = sessions[session_id]
    session['sequence'].clear()
    session['sentence'] = []
    session['current_label'] = ''
    session['current_confidence'] = 0.0
    session['last_prediction_time'] = 0.0
    session['running'] = True
    session['message'] = 'Spell session started'


@router.post('/spell/start')
async def spell_start(payload: dict = Body(default={})):
    session_id = str(payload.get('session_id', 'default'))
    session = sessions[session_id]

    if session['running']:
        return JSONResponse({
            'success': True,
            'running': True,
            'session_id': session_id,
            'message': 'Already running',
            'sentence': ' '.join(session['sentence'])
        })

    _reset_spell_session(session_id)
    return JSONResponse({
        'success': True,
        'running': True,
        'session_id': session_id,
        'message': 'Spell session started',
        'sentence': ''
    })


@router.post('/spell/process')
async def spell_process(
    image: UploadFile = File(...),
    session_id: str = Form('default')
):
    session = sessions[session_id]

    if not session['running']:
        return JSONResponse({'success': False, 'message': 'Session not running'}, status_code=400)

    image_bytes = await image.read()
    if not image_bytes:
        return JSONResponse({'success': False, 'message': 'No image data'}, status_code=400)

    np_img = np.frombuffer(image_bytes, np.uint8)
    frame = cv2.imdecode(np_img, cv2.IMREAD_COLOR)
    if frame is None:
        return JSONResponse({'success': False, 'message': 'Unable to decode frame'}, status_code=400)

    try:
        features = extract_keypoints(frame)
    except Exception as e:
        return JSONResponse({'success': False, 'message': f'Feature extraction failed: {e}'}, status_code=500)

    if features is None or not isinstance(features, np.ndarray) or features.size == 0:
        session['message'] = 'Waiting for a clear hand sign'
        return JSONResponse({
            'success': True,
            'running': session['running'],
            'ready': False,
            'label': '',
            'confidence': 0.0,
            'accepted': False,
            'sentence': ' '.join(session['sentence']),
            'message': session['message'],
            'frames_collected': len(session['sequence'])
        })

    async with session_locks[session_id]:
        session['sequence'].append(features)
        frame_count = len(session['sequence'])

        if frame_count < SEQUENCE_LENGTH:
            session['message'] = f'Collecting frames: {frame_count}/{SEQUENCE_LENGTH}'
            return JSONResponse({
                'success': True,
                'running': session['running'],
                'ready': False,
                'label': '',
                'confidence': 0.0,
                'accepted': False,
                'sentence': ' '.join(session['sentence']),
                'message': session['message'],
                'frames_collected': frame_count
            })

        now = time.time()
        if session['last_prediction_time'] > 0.0 and now - session['last_prediction_time'] < 0.5:
            return JSONResponse({
                'success': True,
                'running': session['running'],
                'ready': True,
                'label': session['current_label'],
                'confidence': session['current_confidence'],
                'accepted': False,
                'sentence': ' '.join(session['sentence']),
                'message': 'Waiting for next prediction',
                'frames_collected': frame_count
            })

        try:
            word, confidence, _ = predict_realtime_sequence(session['sequence'])
        except Exception as e:
            return JSONResponse({'success': False, 'message': f'Model prediction failed: {e}'}, status_code=500)

        session['last_prediction_time'] = now
        session['current_label'] = word
        session['current_confidence'] = float(confidence)

        accepted = False
        if confidence >= CONFIDENCE_THRESHOLD:
            if not session['sentence'] or session['sentence'][-1] != word:
                session['sentence'].append(word)
                accepted = True
                session['message'] = f'Accepted: {word}'
            else:
                session['message'] = 'Duplicate letter skipped'
        else:
            session['message'] = f'Low confidence ({confidence:.2f})'

    return JSONResponse({
        'success': True,
        'running': session['running'],
        'ready': True,
        'label': session['current_label'],
        'confidence': session['current_confidence'],
        'accepted': accepted,
        'sentence': ' '.join(session['sentence']),
        'message': session['message'],
        'frames_collected': len(session['sequence'])
    })


@router.post('/spell/stop')
async def spell_stop(payload: dict = Body(default={})):
    session_id = str(payload.get('session_id', 'default'))
    session = sessions[session_id]
    session['running'] = False
    session['message'] = 'Spell session stopped'

    return JSONResponse({
        'success': True,
        'running': False,
        'session_id': session_id,
        'sentence': ' '.join(session['sentence']),
        'message': session['message']
    })


@router.get('/spell/status')
async def spell_status(session_id: str = 'default'):
    session = sessions[session_id]
    return JSONResponse({
        'success': True,
        'running': session['running'],
        'session_id': session_id,
        'label': session['current_label'],
        'confidence': session['current_confidence'],
        'sentence': ' '.join(session['sentence']),
        'frames_collected': len(session['sequence']),
        'message': session['message']
    })
