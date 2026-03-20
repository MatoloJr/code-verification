// Function to show messages
function showMessage(element, message, success = false) {
    element.textContent = message;
    element.style.color = success ? '#4CAF50' : '#d9534f';
}

// Send verification code handler
document.getElementById('get-code').addEventListener('click', async () => {
    const contact = document.getElementById('contact').value;
    const messageElement = document.getElementById('code-message');

    if (contact) {
        try {
            const response = await fetch('/send-verification-code', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ contact })
            });

            if (!response.ok) {
                const errorData = await response.json();
                showMessage(messageElement, errorData.message || 'Failed to send code');
            } else {
                const result = await response.json();
                showMessage(messageElement, result.message || 'Code sent successfully!', true);
            }
        } catch (error) {
            showMessage(messageElement, 'Error sending code: ' + error.message);
        }
    } else {
        showMessage(messageElement, 'Please enter a valid contact!');
    }
});

// Verify code handler
document.getElementById('verify-code').addEventListener('click', async () => {
    const contact = document.getElementById('contact').value;
    const code = document.getElementById('verification-code').value;
    const messageElement = document.getElementById('verify-message');

    if (contact && code) {
        try {
            const response = await fetch('/verify-code', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ contact, code })
            });

            if (!response.ok) {
                const errorData = await response.json();
                showMessage(messageElement, errorData.message || 'Verification failed');
            } else {
                const result = await response.json();
                showMessage(messageElement, result.message || 'Verification successful!', true);
            }
        } catch (error) {
            showMessage(messageElement, 'Error verifying code: ' + error.message);
        }
    } else {
        showMessage(messageElement, 'Please enter all fields!');
    }
});
