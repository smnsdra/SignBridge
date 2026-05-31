from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from services.progress_service import (
    get_user_progress,
    update_progress,
    add_completed_word,
    add_mastered_letter,
    add_quiz_score,
    update_challenge_progress
)
from auth.auth import get_current_user
from auth.models import User

router = APIRouter()

class ProgressUpdateRequest(BaseModel):
    lesson_id: int
    completed: bool
    accuracy: float

class WordRequest(BaseModel):
    word: str

class LetterRequest(BaseModel):
    letter: str

class QuizRequest(BaseModel):
    score: float
    total: int

class ChallengeRequest(BaseModel):
    challenge_id: str
    progress_data: dict

@router.get('/api/progress/me')
async def get_progress_me(current_user: User = Depends(get_current_user)):
    """Get current user progress."""
    progress = get_user_progress(current_user.email)
    return JSONResponse(content={"success": True, "progress": progress})

@router.post('/api/progress/update')
async def update_progress_endpoint(
    request: ProgressUpdateRequest,
    current_user: User = Depends(get_current_user)
):
    """Update progress for current user."""
    progress = update_progress(
        current_user.email,
        request.lesson_id,
        request.completed,
        request.accuracy,
    )
    return JSONResponse(content={"success": True, "progress": progress})

@router.post('/api/progress/word')
async def add_word_completion(
    request: WordRequest,
    current_user: User = Depends(get_current_user)
):
    """Mark a word as completed for current user."""
    progress = add_completed_word(current_user.email, request.word)
    return JSONResponse(content={"success": True, "progress": progress})

@router.post('/api/progress/letter')
async def add_letter_mastery(
    request: LetterRequest,
    current_user: User = Depends(get_current_user)
):
    """Mark a letter as mastered for current user."""
    progress = add_mastered_letter(current_user.email, request.letter)
    return JSONResponse(content={"success": True, "progress": progress})

@router.post('/api/progress/quiz')
async def add_quiz_result(
    request: QuizRequest,
    current_user: User = Depends(get_current_user)
):
    """Add quiz result for current user."""
    progress = add_quiz_score(current_user.email, request.score, request.total)
    return JSONResponse(content={"success": True, "progress": progress})

@router.post('/api/progress/challenge')
async def update_challenge(
    request: ChallengeRequest,
    current_user: User = Depends(get_current_user)
):
    """Update challenge progress for current user."""
    progress = update_challenge_progress(
        current_user.email,
        request.challenge_id,
        request.progress_data,
    )
    return JSONResponse(content={"success": True, "progress": progress})
