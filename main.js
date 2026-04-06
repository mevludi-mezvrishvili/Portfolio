
document.addEventListener('DOMContentLoaded', () => {
    gsap.registerPlugin(ScrollTrigger);

    // 1. Lenis Smooth Scroll Setup
    const lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        direction: 'vertical',
        gestureDirection: 'vertical',
        smooth: true,
        mouseMultiplier: 1,
        smoothTouch: false,
        touchMultiplier: 2,
    });

    function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    // Sync Lenis with GSAP
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0, 0);

    // 2. Initial Hero Animations
    const heroElements = document.querySelectorAll('.hero-elem');

    gsap.set(heroElements, { y: 30, opacity: 0, visibility: 'visible' });

    const heroTl = gsap.timeline({ defaults: { ease: 'power3.out', duration: 1 } });
    heroTl.to(heroElements, {
        y: 0,
        opacity: 1,
        stagger: 0.15,
        delay: 0.2
    });

    // 3. Scroll Reveal Animations
    const revealElements = document.querySelectorAll('.reveal-on-scroll');

    revealElements.forEach(el => {
        gsap.fromTo(el,
            { y: 50, opacity: 0 },
            {
                y: 0,
                opacity: 1,
                duration: 1,
                ease: 'power2.out',
                scrollTrigger: {
                    trigger: el,
                    start: 'top 85%',
                    toggleActions: 'play none none reverse'
                }
            }
        );
    });

    // 4. Staggered Cards Animation
    const projectCards = document.querySelectorAll('.project-card-wrapper');

    gsap.fromTo(projectCards,
        { y: 60, opacity: 0 },
        {
            y: 0,
            opacity: 1,
            duration: 0.8,
            stagger: 0.15,
            ease: 'power3.out',
            scrollTrigger: {
                trigger: '#projects',
                start: 'top 75%',
                toggleActions: 'play none none reverse'
            }
        }
    );

    // 5. Hamburger Menu Logic
    const hamburgerBtn = document.getElementById('mainHamburgerBtn');
    const navLinks = document.getElementById('mainNavLinks');
    function toggleNav() {
        navLinks.classList.toggle('active');
        hamburgerBtn.classList.toggle('open');
    }
    hamburgerBtn.addEventListener('click', toggleNav);

    navLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
            hamburgerBtn.classList.remove('open');
        });
    });
});

// ფუნქციონალური ინტერაქციები (Toast შეტყობინებები)
function showModalNotification(title, message) {
    const modal = document.getElementById('modalNotification');
    if (!modal) return;
    modal.innerHTML = `<strong>${title}</strong><span>${message}</span>`;
    modal.classList.add('show');

    clearTimeout(showModalNotification.timeout);
    showModalNotification.timeout = setTimeout(() => {
        modal.classList.remove('show');
    }, 2600);
}

function showToast(message) {
    showModalNotification('Notification', message);
}

function handleContactSubmit(event) {
    event.preventDefault();

    // მარტივი ვერიფიკაცია
    const inputs = event.target.querySelectorAll('input, textarea');
    let isValid = true;
    inputs.forEach(input => {
        if (!input.value.trim()) isValid = false;
    });

    if (isValid) {
        showToast('მესიჯი წარმატებით გაიგზავნა! მალე დაგიკავშირდებით.');
        event.target.reset(); // ფორმის გასუფთავება
    } else {
        showToast('გთხოვთ, შეავსოთ ყველა ველი.');
    }
}
