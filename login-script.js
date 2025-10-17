$(document).ready(function() {
    $('#loginForm').submit(async function(e) {
        e.preventDefault();
        const username = $('#username').val();
        const password = $('#password').val();
        
        try {
            const response = await fetch('http://localhost:3000/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });
            const data = await response.json();
            
            if (data.success) {
                localStorage.setItem('sessionId', data.sessionId);
                window.location.href = 'index.html';
            } else {
                $('#errorMsg').text(data.message).show();
            }
        } catch (err) {
            $('#errorMsg').text('Server error. Check if backend is running.').show();
        }
    });
});