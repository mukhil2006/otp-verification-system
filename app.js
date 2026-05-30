document.addEventListener('DOMContentLoaded', () => {
    // Select elements
    const otpForm = document.getElementById('otpForm');
    const inputs = Array.from(document.querySelectorAll('.otp-input'));
    const verifyBtn = document.getElementById('verifyBtn');
    const resendBtn = document.getElementById('resendBtn');
    const timerCount = document.getElementById('timerCount');
    const errorContainer = document.getElementById('errorContainer');
    const errorMessage = document.getElementById('errorMessage');
    const verificationCard = document.getElementById('verificationCard');
    const successCard = document.getElementById('successCard');
    const backBtn = document.getElementById('backBtn');
    const continueBtn = document.getElementById('continueBtn');
    const userEmailSpan = document.getElementById('userEmail');

    // Configuration
    const RESEND_COOLDOWN = 30; // seconds
    let resendTimer = null;
    
    // Simulating server side state
    // We start with a default code. To make testing easy, we generate a random code and display it.
    let currentMockOtp = generateRandomOtp();
    console.log(`[SYSTEM] Initial Verification Code Generated: ${currentMockOtp}`);

    // Generate random 6-digit OTP
    function generateRandomOtp() {
        return Math.floor(100000 + Math.random() * 900000).toString();
    }

    // Initialize Page
    function init() {
        // Start resend cooldown
        startTimer(RESEND_COOLDOWN);
        
        // Focus first input
        if (inputs[0]) {
            inputs[0].focus();
        }

        // Attach Event Listeners
        setupInputHandlers();
        
        // Form submission
        otpForm.addEventListener('submit', handleVerify);
        
        // Resend button
        resendBtn.addEventListener('click', handleResend);

        // Back button action
        backBtn.addEventListener('click', () => {
            alert('Redirecting back to login screen...');
        });

        // Continue button action
        continueBtn.addEventListener('click', () => {
            alert('Loading your dashboard...');
        });
    }

    // Set up Input Event Handlers (Focus navigation, backspace, numeric verification, copy-paste)
    function setupInputHandlers() {
        inputs.forEach((input, index) => {
            // 1. Numeric validation and Auto-advance
            input.addEventListener('input', (e) => {
                const value = e.target.value;
                
                // Allow only digits
                if (!/^[0-9]$/.test(value)) {
                    e.target.value = '';
                    input.classList.remove('filled');
                    return;
                }

                input.classList.add('filled');

                // Auto-focus next input
                if (index < inputs.length - 1) {
                    inputs[index + 1].focus();
                    inputs[index + 1].select();
                }
            });

            // 2. Keyboard Navigation (Backspace, Arrows)
            input.addEventListener('keydown', (e) => {
                if (e.key === 'Backspace') {
                    if (input.value === '') {
                        // Current field is empty, move focus to previous and clear it
                        if (index > 0) {
                            inputs[index - 1].focus();
                            inputs[index - 1].value = '';
                            inputs[index - 1].classList.remove('filled');
                        }
                    } else {
                        // Current field is filled, clear it
                        input.value = '';
                        input.classList.remove('filled');
                    }
                    e.preventDefault();
                } else if (e.key === 'ArrowLeft') {
                    if (index > 0) {
                        inputs[index - 1].focus();
                        inputs[index - 1].select();
                    }
                    e.preventDefault();
                } else if (e.key === 'ArrowRight') {
                    if (index < inputs.length - 1) {
                        inputs[index + 1].focus();
                        inputs[index + 1].select();
                    }
                    e.preventDefault();
                }
            });

            // 3. Clear inputs on click for easier re-entry
            input.addEventListener('click', () => {
                input.select();
            });

            // 4. Clipboard paste handling
            input.addEventListener('paste', handlePaste);
        });
    }

    // Paste handler to split codes and distribute them to the inputs
    function handlePaste(e) {
        e.preventDefault();
        
        // Get clipboard content
        const pasteData = (e.clipboardData || window.clipboardData).getData('text');
        
        // Extract digits
        const digits = pasteData.replace(/\D/g, '').substring(0, 6);
        
        if (digits.length === 0) return;

        // Populate inputs starting from index 0
        digits.split('').forEach((char, idx) => {
            if (inputs[idx]) {
                inputs[idx].value = char;
                inputs[idx].classList.add('filled');
            }
        });

        // Focus the appropriate input
        const focusIndex = Math.min(digits.length, inputs.length - 1);
        inputs[focusIndex].focus();
    }

    // Cooldown Timer Logic
    function startTimer(seconds) {
        clearInterval(resendTimer);
        let timeLeft = seconds;
        
        resendBtn.disabled = true;
        resendBtn.innerHTML = `Resend in <span id="timerCount">${timeLeft}</span>s`;
        
        resendTimer = setInterval(() => {
            timeLeft--;
            const timerSpan = document.getElementById('timerCount');
            if (timerSpan) {
                timerSpan.textContent = timeLeft;
            }
            
            if (timeLeft <= 0) {
                clearInterval(resendTimer);
                resendBtn.disabled = false;
                resendBtn.textContent = 'Resend Code';
            }
        }, 1000);
    }

    // Display Error Alert
    function showError(message) {
        errorMessage.textContent = message;
        errorContainer.classList.add('visible');
        
        // Shake verification card
        verificationCard.classList.add('shake');
        // Clear shake class after animation completes so it can shake again
        setTimeout(() => {
            verificationCard.classList.remove('shake');
        }, 500);
    }

    // Hide Error Alert
    function hideError() {
        errorContainer.classList.remove('visible');
    }

    // Handle verification request
    function handleVerify(e) {
        e.preventDefault();
        hideError();

        // Assemble entered code
        const enteredCode = inputs.map(input => input.value).join('');

        // Validation checks
        if (enteredCode.length < 6) {
            showError('Please enter the complete 6-digit verification code.');
            // Find first empty field and focus it
            const firstEmpty = inputs.find(input => input.value === '');
            if (firstEmpty) firstEmpty.focus();
            return;
        }

        // Display loading animation
        setLoadingState(true);

        // Simulate server verification latency (1.5 seconds)
        setTimeout(() => {
            setLoadingState(false);

            if (enteredCode === currentMockOtp) {
                // Successful verification
                showSuccessState();
            } else {
                // Verification failed
                showError('The verification code is incorrect or has expired. Please check your mail and try again.');
                inputs.forEach(input => {
                    input.value = '';
                    input.classList.remove('filled');
                });
                inputs[0].focus();
            }
        }, 1500);
    }

    // Set loading indicator on buttons and inputs
    function setLoadingState(isLoading) {
        if (isLoading) {
            verifyBtn.classList.add('loading');
            verifyBtn.disabled = true;
            inputs.forEach(input => input.disabled = true);
            resendBtn.disabled = true;
        } else {
            verifyBtn.classList.remove('loading');
            verifyBtn.disabled = false;
            inputs.forEach(input => input.disabled = false);
            // Re-evaluate if timer allows enabling the resend button
            if (resendBtn.textContent === 'Resend Code') {
                resendBtn.disabled = false;
            }
        }
    }

    // Transition UI to the success screen
    function showSuccessState() {
        // Animate fading out main card and fading in success card
        verificationCard.style.animation = 'cardEntrance 0.4s ease reverse forwards';
        
        setTimeout(() => {
            verificationCard.style.display = 'none';
            successCard.style.display = 'flex';
            successCard.style.animation = 'cardEntrance 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards';
        }, 400);
    }

    // Handle resending verification code
    function handleResend() {
        hideError();
        
        // Generate new code
        currentMockOtp = generateRandomOtp();
        console.log(`[SYSTEM] New Verification Code Generated: ${currentMockOtp}`);

        // Visual flash success indicators
        const originalText = resendBtn.textContent;
        resendBtn.disabled = true;
        resendBtn.textContent = 'Code Sent!';
        resendBtn.style.color = 'var(--color-success)';

        // Clear all inputs
        inputs.forEach(input => {
            input.value = '';
            input.classList.remove('filled');
        });
        inputs[0].focus();

        // Reset state after 1.5 seconds and restart cooldown timer
        setTimeout(() => {
            resendBtn.style.color = '';
            startTimer(RESEND_COOLDOWN);
            alert(`A new verification code (${currentMockOtp}) has been sent to your registered email!`);
        }, 1500);
    }

    // Run app init
    init();
});
