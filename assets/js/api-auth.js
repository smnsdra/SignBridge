// Shared API utility for authenticated requests
(function() {
	window.apiCall = async function(endpoint, method = 'GET', data = null) {
		const token = localStorage.getItem('auth_token');
		const headers = {
			'Content-Type': 'application/json'
		};
		
		if (token) {
			headers['Authorization'] = `Bearer ${token}`;
		}

		const options = {
			method,
			headers
		};

		if (data && (method === 'POST' || method === 'PUT')) {
			options.body = JSON.stringify(data);
		}

		console.log('[STEP 5] apiCall entered', {
			endpoint,
			method,
			data,
			options: {
				headers,
				body: options.body
			},
			auth_token_exists: !!token,
			isUserSignedIn: window.isUserSignedIn && window.isUserSignedIn()
		});

		try {
			const response = await fetch(endpoint, options);
			const json = await response.json();
			console.log('[STEP 5] apiCall response received', {
				endpoint,
				status: response.status,
				responseBody: json
			});
			if (response.status === 401) {
				// Token expired or invalid, clear auth
				localStorage.removeItem('auth_token');
				localStorage.removeItem('user_email');
				if (window.updateNavbarAuth) window.updateNavbarAuth();
				throw new Error('Session expired. Please sign in again.');
			}
			
			return { status: response.status, data: json };
		} catch (error) {
			console.error('API call error:', error);
			throw error;
		}
	};

	window.isUserSignedIn = function() {
		return !!localStorage.getItem('auth_token');
	};

	window.fireAndForgetLetter = function(letter) {
		console.log('[STEP 3] fireAndForgetLetter entered', {
			letter,
			isUserSignedIn: window.isUserSignedIn(),
			auth_token_exists: !!localStorage.getItem('auth_token')
		});
		if (!window.isUserSignedIn()) return;
		window.masterletter(letter).catch((err) => { console.error('[STEP 3] fireAndForgetLetter error', err); });
	};

	window.fireAndForgetWord = function(word) {
		if (!window.isUserSignedIn()) return;
		window.completeWord(word).catch(() => {});
	};

	window.saveProgress = async function(progressData) {
		try {
			const result = await window.apiCall('/api/progress/update', 'POST', progressData);
			if (result.status === 200 && result.data.success) {
				return result.data.progress;
			}
		} catch (error) {
			console.error('Failed to save progress:', error);
		}
		return null;
};

	window.completeWord = async function(word) {
		try {
			const result = await window.apiCall('/api/progress/word', 'POST', { word });
			if (result.status === 200 && result.data.success) {
				return result.data.progress;
			}
		} catch (error) {
			console.error('Failed to mark word complete:', error);
		}
		return null;
	};

	window.masterletter = async function(letter) {
		console.log('[STEP 4] masterletter entered', { letter });
		try {
			const result = await window.apiCall('/api/progress/letter', 'POST', { letter });
			console.log('[STEP 4] masterletter response', { result });
			if (result.status === 200 && result.data.success) {
				console.log('[STEP 6] POST /api/progress/letter succeeded', { letter, progress: result.data.progress });
				try {
					const progress = await window.getUserProgress();
					console.log('[STEP 6] GET /api/progress/me after letter save', {
						mastered_letters: progress?.mastered_letters,
						hasNewLetter: Array.isArray(progress?.mastered_letters) ? progress.mastered_letters.includes(letter) : false
					});
				} catch (error) {
					console.error('[STEP 6] getUserProgress after POST failed', error);
				}
				return result.data.progress;
			}
		} catch (error) {
			console.error('Failed to mark letter mastered:', error);
		}
		return null;
	};

	window.submitQuizScore = async function(score, total) {
		try {
			const result = await window.apiCall('/api/progress/quiz', 'POST', { score, total });
			if (result.status === 200 && result.data.success) {
				return result.data.progress;
			}
		} catch (error) {
			console.error('Failed to submit quiz score:', error);
		}
		return null;
	};

	window.getUserProgress = async function() {
		try {
			const result = await window.apiCall('/api/progress/me', 'GET');
			if (result.status === 200 && result.data.success) {
				return result.data.progress;
			}
		} catch (error) {
			console.error('Failed to fetch user progress:', error);
		}
		return null;
	};
})();
