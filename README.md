# SignBridge

## AI-Powered Sign Language Learning and Real-Time Translation Platform

SignBridge is an AI-powered platform designed to help users learn sign language, track their learning progress, and perform real-time sign recognition using computer vision and deep learning techniques.

The project combines educational modules, quizzes, progress tracking, authentication, and AI-powered gesture recognition within a modern web-based learning environment.

---

# Features

* 🔤 Alphabet Learning Module
* 📚 Word Learning Module
* 🎯 Interactive Quiz System
* 📊 Progress Tracking Dashboard
* 🎥 Real-Time Alphabet Recognition
* 🎥 Real-Time Word Recognition
* 🔄 Sign Language Translation
* 🔐 User Authentication System
* 🤖 AI-Powered Gesture Recognition

---

# Technology Stack

## Frontend

* HTML5
* CSS3
* Bootstrap 5
* JavaScript

## Backend

* FastAPI
* Python 3.10
* Uvicorn
* SQLAlchemy

## AI / Machine Learning

* TensorFlow 2.13
* Keras
* NumPy
* Scikit-Learn

## Computer Vision

* OpenCV
* MediaPipe

---

# Project Structure

```text
SignBridge/
│
├── main.py
├── server.py
├── requirements.txt
│
├── auth/
├── backend/
├── routers/
├── services/
├── utils/
│
├── assets/
│   ├── css/
│   ├── js/
│   ├── img/
│   ├── videos/
│   └── vendor/
│
├── learn.html
├── alphabet.html
├── words.html
├── translate.html
├── quiz.html
├── progress.html
├── realtime_alphabet.html
├── realtime_words.html
└── signup.html
```

---

# Backend Architecture

## auth/

Handles:

* User registration
* Login
* Password hashing
* Authentication
* Email verification
* User models and schemas

## routers/

Contains FastAPI endpoints used by frontend pages.

Examples:

* alphabet_router.py
* words_router.py
* translator_router.py
* quiz_router.py
* progress_router.py

## services/

Contains application business logic and AI processing.

Examples:

* prediction_service.py
* realtime_service.py
* progress_service.py
* translator_realtime_engine.py
* video_service.py

## utils/

Shared helper functions and reusable utilities.

## backend/

Database and legacy backend modules used by authentication and API services.

---

# System Architecture

```text
User
 │
 ▼
Frontend Pages
 │
 ▼
FastAPI Routers
 │
 ▼
Services Layer
 │
 ├── Authentication
 ├── Progress Tracking
 ├── Translation Engine
 └── Prediction Services
 │
 ▼
TensorFlow + MediaPipe
 │
 ▼
Results Returned To Browser
```

---

# Installation

## Prerequisites

* Python 3.10
* Git

---

## Clone Repository

```bash
git clone https://github.com/smnsdra/SignBridge.git
cd SignBridge
```

---

## Create Virtual Environment

### Windows

```bash
python -m venv signai_env_v2
signai_env_v2\Scripts\activate
```

### Linux / macOS

```bash
python -m venv signai_env_v2
source signai_env_v2/bin/activate
```

---

## Upgrade Pip

```bash
python -m pip install --upgrade pip
```

---

## Install Dependencies

```bash
pip install -r requirements.txt
```

---

# Quick Start

Run the application:

```bash
python main.py
```

Then open:

```text
http://localhost:8000/progress.html
```

The Progress page currently acts as the main entry point of the platform.

---

# Main Website Pages

| Page                   | Description                           |
| ---------------------- | ------------------------------------- |
| learn.html             | Learning hub for all modules          |
| alphabet.html          | Alphabet learning and practice        |
| words.html             | Word learning and vocabulary training |
| realtime_alphabet.html | Live alphabet recognition             |
| realtime_words.html    | Live word recognition                 |
| quiz.html              | Quiz categories page                  |
| quiz_af.html           | Real-time alphabet quiz               |
| af_mcq_quiz.html       | Multiple-choice alphabet quiz         |
| translate.html         | Sign-to-text translation interface    |
| progress.html          | Learning progress dashboard           |

---

# Alphabet Recognition Pipeline

Dataset folder:

```text
asl_alphabet_train/
```

Workflow:

```bash
python create_landmark_dataset.py
python train_landmarks.py
python realtime_landmarks.py
```

### create_landmark_dataset.py

Extracts MediaPipe hand landmarks from alphabet images and creates a structured landmark dataset.

### train_landmarks.py

Trains the alphabet recognition model using the generated landmark dataset.

### realtime_landmarks.py

Runs real-time alphabet recognition using webcam input.

---

# Word Recognition Pipeline

Dataset folder:

```text
dataset/
```

Workflow:

```bash
python keypoints.py
python train.py
python realtime.py
```

### keypoints.py

Extracts pose, hand, and face keypoints from videos and stores processed sequences.

### train.py

Trains the word recognition CNN-LSTM model.

### realtime.py

Runs real-time word recognition using webcam input.

---

# AI Recognition Workflow

1. Webcam video capture using OpenCV.
2. Landmark extraction using MediaPipe.
3. Landmark preprocessing and normalization.
4. TensorFlow model inference.
5. Real-time prediction generation.
6. Results returned to the browser.

---

# External Resources (Download Separately)

The repository does not include large datasets, trained models, generated keypoints, or database files.

Required external resources:

* asl_alphabet_train/
* dataset/
* data/
* cnn_lstm_output/
* Trained models (.keras, .h5)
* Generated keypoints (.npy)
* app.db
* users.db
* prediction.json
* progress.json

## Downloads

### Dataset Package

[GOOGLE DRIVE LINK]

### Models Package

[GOOGLE DRIVE LINK]

### Runtime Files

[GOOGLE DRIVE LINK]

---

# Screenshots

## Learning Hub

![Learning Hub](docs/images/learn.png)

## Alphabet Learning

![Alphabet Learning](docs/images/alphabet.png)

## Word Learning

![Word Learning](docs/images/words.png)

## Real-Time Alphabet Recognition

![Realtime Alphabet](docs/images/realtime_alphabet.png)

## Real-Time Word Recognition

![Realtime Words](docs/images/realtime_words.png)

## Quiz Categories

![Quiz Categories](docs/images/quiz.png)

## MCQ Quiz

![MCQ Quiz](docs/images/mcq_quiz.png)

## Translation

![Translation](docs/images/translate.png)

## Progress Dashboard

![Progress Dashboard](docs/images/progress.png)

---

# Demo Video

[ADD DEMO VIDEO LINK]

---

# Dependencies

Major libraries used in the project:

* FastAPI
* Uvicorn
* SQLAlchemy
* TensorFlow
* TensorFlow-Intel
* MediaPipe
* OpenCV
* NumPy
* Pandas
* Scikit-Learn
* Matplotlib
* Pillow
* Flask
* Python-JOSE
* Passlib
* Email Validator
* pyttsx3

All exact versions are listed in `requirements.txt`.

---

# Future Improvements

* Expand the vocabulary recognition system to support a significantly larger number of words and phrases beyond the current dataset.

* Increase dataset size and diversity to improve model accuracy, robustness, and real-world performance.

* Add Text-to-Speech (TTS) functionality so translated signs can be automatically converted into spoken audio.

* Improve sentence-level translation by combining recognized signs into more natural and grammatically correct sentences.

* Introduce game-based learning experiences and interactive challenges to make sign language learning more engaging.

* Add additional quiz formats with different difficulty levels and adaptive learning mechanisms.

* Develop song-based challenges where users perform songs using sign language and receive feedback on their performance.

* Create community features that allow users to share progress, participate in challenges, and learn collaboratively.

* Support additional sign language datasets and regional sign language variations.

* Develop mobile applications and Progressive Web App (PWA) support.

* Add real-time communication features and collaborative learning sessions.

* Explore AI-powered personalized learning recommendations based on user performance and progress.

---

# Authors

Sdra Samman
Boshra Obaidi

---

# License

This project was developed for educational and research purposes.
