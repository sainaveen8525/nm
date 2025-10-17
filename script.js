$(document).ready(async function() {
    const sessionId = localStorage.getItem('sessionId');
    if (!sessionId) {
        window.location.href = 'login.html';
        return;
    }

    // Fetch cart count
    async function updateCartCount() {
        try {
            const response = await fetch(`http://localhost:3000/cart/${sessionId}`);
            const data = await response.json();
            $('#cartCount').text(data.cart.reduce((sum, item) => sum + item.qty, 0));
        } catch (err) {
            console.log('Cart fetch error');
        }
    }
    updateCartCount();

    // Scroll reveal for products
    const reveals = document.querySelectorAll('.reveal');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    });
    reveals.forEach(reveal => observer.observe(reveal));

    // Multi-slider setup (repeat for each product)
    const products = ['headphones', 'earbuds', 'phone', 'computer', 'fridge'];
    products.forEach(product => {
        let currentSlide = 0;
        const totalSlides = 4; // Fixed 4 images
        let autoSlideInterval;

        function initSlider() {
            $(`#slider-${product} .slide`).each(function(index) {
                if (index === 0) $(this).addClass('active');
                else $(this).removeClass('active');
            });
            updateSlideNumber();
            updateDots();
            startAutoSlide();
        }

        function updateSlideNumber() {
            $(`#slider-${product} .slide-number`).text(`${currentSlide + 1}/${totalSlides}`);
        }

        function updateDots() {
            $(`#slider-${product} .dot`).removeClass('active').eq(currentSlide).addClass('active');
        }

        function goToSlide(slideIndex) {
            if (slideIndex < 0) slideIndex = totalSlides - 1;
            if (slideIndex >= totalSlides) slideIndex = 0;
            const current = $(`#slider-${product} .slide.active`);
            const nextSlide = $(`#slider-${product} .slide`).eq(slideIndex);
            current.removeClass('active').addClass('prev');
            nextSlide.removeClass('prev').addClass('active');
            currentSlide = slideIndex;
            updateSlideNumber();
            updateDots();
        }

        function nextSlide() { goToSlide(currentSlide + 1); }
        function prevSlide() { goToSlide(currentSlide - 1); }

        function startAutoSlide() {
            autoSlideInterval = setInterval(nextSlide, 4000);
        }
        function stopAutoSlide() { clearInterval(autoSlideInterval); }

        // Events (hover, buttons, dots, touch)
        $(`.slider-container[data-product="${product}"]`).hover(stopAutoSlide, startAutoSlide);
        $(`#next-${product}`).click(() => { stopAutoSlide(); nextSlide(); startAutoSlide(); });
        $(`#prev-${product}`).click(() => { stopAutoSlide(); prevSlide(); startAutoSlide(); });
        $(`#slider-${product} .dot`).click(function() {
            const slideIndex = $(this).data('slide');
            stopAutoSlide(); goToSlide(slideIndex); startAutoSlide();
        });

        // Touch swipe
        let startX = 0, endX = 0;
        $(`#slider-${product}`).on('touchstart', e => startX = e.originalEvent.touches[0].clientX);
        $(`#slider-${product}`).on('touchend', e => {
            endX = e.originalEvent.changedTouches[0].clientX;
            const diff = startX - endX;
            if (Math.abs(diff) > 50) {
                if (diff > 0) nextSlide(); else prevSlide();
            }
        });

        initSlider();
    });

    // Add to cart
    $('.add-to-cart-btn').click(async function() {
        const product = $(this).data('product');
        const price = $(this).data('price');
        try {
            await fetch(`http://localhost:3000/cart/${sessionId}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ product, price })
            });
            $(this).text('Added! ✓').css({ background: '#27ae60' });
            setTimeout(() => $(this).text('Add to Cart').css({ background: '#3498db' }), 1500);
            updateCartCount();
        } catch (err) {
            alert('Add to cart failed. Check backend.');
        }
    });

    // Keyboard nav (global for first slider, extend if needed)
    $(document).keydown(e => {
        if (e.which === 37) prevSlide(); // Left
        if (e.which === 39) nextSlide(); // Right
    });
});