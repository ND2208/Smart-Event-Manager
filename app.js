/* -------------------------------------------------------------
 * AETHERIS - INTERACTIVE LOGIC ENGINE (app.js)
 * High-performance UI interactions & dynamic micro-effects
 * ------------------------------------------------------------- */

document.addEventListener('DOMContentLoaded', () => {
    // Initialize Lucide icons
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }

    // 1. DYNAMIC NAVIGATION BAR SCROLL STATE
    const navbar = document.getElementById('main-navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // Mobile Menu Toggle
    const mobileToggle = document.getElementById('mobile-menu-toggle');
    if (mobileToggle) {
        mobileToggle.addEventListener('click', () => {
            navbar.classList.toggle('mobile-active');
        });
    }

    // Close mobile menu when clicking nav links
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navbar.classList.remove('mobile-active');
        });
    });

    // 2. CANVAS PARTICLE SYSTEM (Calm Floating Micro-particles)
    const canvas = document.getElementById('particle-canvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let particles = [];
        let width = canvas.width = window.innerWidth;
        let height = canvas.height = window.innerHeight;

        // Resize handler
        window.addEventListener('resize', () => {
            width = canvas.width = window.innerWidth;
            height = canvas.height = window.innerHeight;
        });

        // Mouse pointer coordinates for interactive attraction
        const mouse = { x: null, y: null, radius: 150 };
        window.addEventListener('mousemove', (e) => {
            mouse.x = e.clientX;
            mouse.y = e.clientY;
        });
        window.addEventListener('mouseleave', () => {
            mouse.x = null;
            mouse.y = null;
        });

        // Particle class definition
        class Particle {
            constructor() {
                this.reset();
            }

            reset() {
                this.x = Math.random() * width;
                this.y = height + Math.random() * 100;
                this.size = Math.random() * 2.5 + 0.5;
                this.speedX = Math.random() * 0.4 - 0.2;
                this.speedY = -(Math.random() * 0.6 + 0.15); // Calm upward movement
                this.alpha = Math.random() * 0.5 + 0.1;
                this.color = Math.random() > 0.5 ? '#2dd4bf' : '#0ea5e9'; // Coral or Blue
            }

            update() {
                this.x += this.speedX;
                this.y += this.speedY;

                // Mouse interaction (gentle attraction)
                if (mouse.x !== null && mouse.y !== null) {
                    const dx = mouse.x - this.x;
                    const dy = mouse.y - this.y;
                    const distance = Math.sqrt(dx * dx + dy * dy);
                    if (distance < mouse.radius) {
                        const force = (mouse.radius - distance) / mouse.radius;
                        this.x += dx * force * 0.02;
                        this.y += dy * force * 0.02;
                    }
                }

                // Recycle particle if it moves out of viewport
                if (this.y < -10 || this.x < -10 || this.x > width + 10) {
                    this.reset();
                }
            }

            draw() {
                ctx.save();
                ctx.globalAlpha = this.alpha;
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fillStyle = this.color;
                // Add soft glowing shadow to larger particles
                if (this.size > 2) {
                    ctx.shadowBlur = 8;
                    ctx.shadowColor = this.color;
                }
                ctx.fill();
                ctx.restore();
            }
        }

        // Generate initial particle cluster
        const particleCount = Math.min(Math.floor(width / 15), 100);
        for (let i = 0; i < particleCount; i++) {
            const p = new Particle();
            // Stagger initial Y coordinate so they distribute evenly at boot
            p.y = Math.random() * height;
            particles.push(p);
        }

        // Loop animation frame
        function animate() {
            ctx.clearRect(0, 0, width, height);
            particles.forEach(p => {
                p.update();
                p.draw();
            });
            requestAnimationFrame(animate);
        }
        animate();
    }

    // 3. INTERACTIVE CARD GLOW (Dynamic border highlights)
    // Tracks mouse coordinate on cards to adjust radial CSS variables
    const cards = document.querySelectorAll('.floating-card, .event-card, .bento-card, .cta-wrapper, .floating-tag, .metric-card');
    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            card.style.setProperty('--mouse-x', `${x}px`);
            card.style.setProperty('--mouse-y', `${y}px`);
        });
    });

    // 4. PARALLAX 3D TILT ON FLOATING HERO CARDS
    const heroSection = document.getElementById('hero');
    const floatingCards = document.querySelectorAll('.cursor-parallax');
    
    if (heroSection) {
        heroSection.addEventListener('mousemove', (e) => {
            const width = window.innerWidth;
            const height = window.innerHeight;
            
            // Normalized values (-0.5 to 0.5) representing cursor displacement from viewport center
            const mouseX = (e.clientX / width) - 0.5;
            const mouseY = (e.clientY / height) - 0.5;

            floatingCards.forEach(card => {
                // Read speed factor multiplier from markup attribute
                const speed = parseFloat(card.getAttribute('data-speed')) || 1;
                
                // Calculate subtle angles and translations based on factor
                const rotateX = mouseY * -15 * Math.abs(speed);
                const rotateY = mouseX * 15 * Math.abs(speed);
                const transX = mouseX * 40 * speed;
                const transY = mouseY * 40 * speed;

                // Build CSS transform matrix
                card.style.transform = `translate3d(${transX}px, ${transY}px, 20px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
            });
        });

        // Reset positions smoothly when mouse exits hero arena
        heroSection.addEventListener('mouseleave', () => {
            floatingCards.forEach(card => {
                card.style.transition = 'transform 1.2s cubic-bezier(0.16, 1, 0.3, 1)';
                card.style.transform = 'translate3d(0, 0, 0) rotateX(0) rotateY(0)';
                // Remove smooth transition after completion to preserve real-time rendering
                setTimeout(() => {
                    card.style.transition = '';
                }, 1200);
            });
        });
    }

    // 5. LIVE COUNTDOWN TIMER (June 12, 2026 10:00:00)
    const targetDate = new Date('June 12, 2026 10:00:00').getTime();
    
    function updateCountdown() {
        const now = new Date().getTime();
        const difference = targetDate - now;

        if (difference <= 0) {
            clearInterval(timerInterval);
            const countdownEl = document.getElementById('countdown');
            if (countdownEl) {
                countdownEl.innerHTML = "<div class='event-active-pulse'>HACKATHON IS LIVE // SYSTEM ACCESS ENABLED</div>";
            }
            return;
        }

        // Time units calculations
        const d = Math.floor(difference / (1000 * 60 * 60 * 24));
        const h = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const m = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
        const s = Math.floor((difference % (1000 * 60)) / 1000);

        // Update DOM with leading zeros
        const daysEl = document.getElementById('days');
        const hoursEl = document.getElementById('hours');
        const minutesEl = document.getElementById('minutes');
        const secondsEl = document.getElementById('seconds');

        if (daysEl) daysEl.innerText = d.toString().padStart(2, '0');
        if (hoursEl) hoursEl.innerText = h.toString().padStart(2, '0');
        if (minutesEl) minutesEl.innerText = m.toString().padStart(2, '0');
        if (secondsEl) secondsEl.innerText = s.toString().padStart(2, '0');
    }

    updateCountdown(); // Run immediately at boot
    const timerInterval = setInterval(updateCountdown, 1000);

    // Dynamic Registered Hackers counter increment (Simulates real-time telemetry)
    const hackerCountEl = document.getElementById('hacker-count');
    if (hackerCountEl) {
        let currentCount = 1420;
        setInterval(() => {
            // Randomly increments counter by 0 to 2 every few seconds
            if (Math.random() > 0.6) {
                currentCount += Math.floor(Math.random() * 3);
                hackerCountEl.innerText = currentCount.toLocaleString();
            }
        }, 4000);
    }

    // 6. INTERACTIVE EVENT CATALOG FILTRATION
    const filterTabs = document.querySelectorAll('#event-filters .filter-btn');
    const eventCards = document.querySelectorAll('#events-container .event-card');

    filterTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // Toggle active state styling on tabs
            filterTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            const filterValue = tab.getAttribute('data-filter');

            eventCards.forEach(card => {
                const category = card.getAttribute('data-category');
                
                if (filterValue === 'all' || category === filterValue) {
                    card.classList.remove('hidden');
                    // Trigger a brief entry scale/opacity animation
                    card.style.animation = 'fadeInUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) both';
                } else {
                    card.classList.add('hidden');
                }
            });
        });
    });

    // Connect event card CTA register clicks to populate selected form field
    const registerActions = document.querySelectorAll('.btn-card-action');
    const focusSelect = document.getElementById('reg-event');
    registerActions.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const eventName = btn.getAttribute('data-event');
            if (focusSelect) {
                // Find matching option and pre-select
                for (let option of focusSelect.options) {
                    if (eventName.toLowerCase().includes(option.text.split(' (')[0].toLowerCase())) {
                        focusSelect.value = option.value;
                        break;
                    }
                }
            }
        });
    });

    // 7. TIMELINE ROADMAP SCROLL TRACKING & PROGRESS
    const timelineProgress = document.getElementById('timeline-progress-bar');
    const timelineItems = document.querySelectorAll('.timeline-item');
    const timelineWrapper = document.querySelector('.timeline-wrapper');

    function updateTimelineScroll() {
        if (!timelineWrapper || !timelineProgress) return;

        const rect = timelineWrapper.getBoundingClientRect();
        const viewportHeight = window.innerHeight;
        
        // Calculate top of timeline entering screen to bottom exiting
        const scrollStart = rect.top - (viewportHeight * 0.5);
        const totalHeight = rect.height;
        
        // Calculate scroll progress percentage (0 to 1) relative to timeline
        let progress = -scrollStart / totalHeight;
        progress = Math.max(0, Math.min(1, progress));

        timelineProgress.style.height = `${progress * 100}%`;
    }

    window.addEventListener('scroll', updateTimelineScroll);
    updateTimelineScroll(); // Run immediately

    // Intersection Observer to activate active states on timeline nodes
    const observerOptions = {
        root: null, // Viewport
        rootMargin: '0px 0px -40% 0px', // Trigger slightly above center
        threshold: 0.2
    };

    const timelineObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            } else {
                // De-activate if scrolled back up past boundary
                const rect = entry.target.getBoundingClientRect();
                if (rect.top > window.innerHeight * 0.6) {
                    entry.target.classList.remove('active');
                }
            }
        });
    }, observerOptions);

    timelineItems.forEach(item => {
        timelineObserver.observe(item);
    });

    // 8. REGISTRATION FORM PORTAL SIMULATION
    const registrationForm = document.getElementById('registration-form');
    const successOverlay = document.getElementById('form-success');
    const submitBtn = document.getElementById('form-submit-btn');
    const resetBtn = document.getElementById('form-reset-btn');

    if (registrationForm && successOverlay) {
        registrationForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const submitSpan = submitBtn.querySelector('span');
            const submitIcon = submitBtn.querySelector('i');

            // Set loading state
            submitBtn.disabled = true;
            if (submitSpan) submitSpan.innerText = 'INITIALIZING INTEGRITY CHECK...';
            if (submitIcon) {
                submitIcon.setAttribute('data-lucide', 'loader-2');
                if (typeof lucide !== 'undefined') lucide.createIcons();
                submitIcon.classList.add('pulse-ring'); // Spin effect
            }

            // Simulate authentication and security checks
            setTimeout(() => {
                // Show success screen overlay
                successOverlay.classList.add('active');

                // Reset button states
                submitBtn.disabled = false;
                if (submitSpan) submitSpan.innerText = 'Get Started';
                if (submitIcon) {
                    submitIcon.setAttribute('data-lucide', 'fingerprint');
                    if (typeof lucide !== 'undefined') lucide.createIcons();
                    submitIcon.classList.remove('pulse-ring');
                }
            }, 1800);
        });

        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                successOverlay.classList.remove('active');
                registrationForm.reset();
            });
        }
    }
});
