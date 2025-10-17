$(document).ready(async function() {
    const sessionId = localStorage.getItem('sessionId');
    if (!sessionId) window.location.href = 'login.html';

    async function loadCart() {
        try {
            const response = await fetch(`http://localhost:3000/cart/${sessionId}`);
            const data = await response.json();
            const cart = data.cart;
            let total = 0;
            let html = '';
            cart.forEach(item => {
                const itemTotal = item.price * item.qty;
                total += itemTotal;
                html += `
                    <div class="cart-item">
                        <h4>${item.product} x${item.qty}</h4>
                        <p>$${item.price} each</p>
                        <p>Subtotal: $${itemTotal.toFixed(2)}</p>
                    </div>
                `;
            });
            $('#cartItems').html(html || '<p>Your cart is empty.</p>');
            $('#total').text(total.toFixed(2));
            $('#placeOrder').prop('disabled', cart.length === 0);
        } catch (err) {
            alert('Cart load failed.');
        }
    }

    $('#placeOrder').click(async function() {
        try {
            const response = await fetch(`http://localhost:3000/order/${sessionId}`, { method: 'POST' });
            const data = await response.json();
            if (data.success) window.location.href = 'success.html';
        } catch (err) {
            alert('Order failed.');
        }
    });

    loadCart();
});