document.addEventListener('DOMContentLoaded', () => {
    // Initialize Lucide Icons
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }

    // Auto-update footer year
    const yearEl = document.getElementById('current-year');
    if (yearEl) {
        yearEl.textContent = new Date().getFullYear();
    }

    /* ==========================================================================
       THEME SWITCHER LOGIC
       ========================================================================== */
    const themeToggleBtn = document.getElementById('theme-toggle');
    const body = document.body;

    // Check for saved theme preference, default to dark
    const savedTheme = localStorage.getItem('theme') || 'dark';

    if (savedTheme === 'light') {
        body.classList.remove('dark-theme');
        body.classList.add('light-theme');
    } else {
        body.classList.remove('light-theme');
        body.classList.add('dark-theme');
    }

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            if (body.classList.contains('dark-theme')) {
                body.classList.remove('dark-theme');
                body.classList.add('light-theme');
                localStorage.setItem('theme', 'light');
            } else {
                body.classList.remove('light-theme');
                body.classList.add('dark-theme');
                localStorage.setItem('theme', 'dark');
            }
        });
    }

    /* ==========================================================================
       MOBILE MENU NAVIGATION
       ========================================================================== */
    const mobileToggle = document.getElementById('mobile-nav-toggle');
    const navMenu = document.getElementById('nav-menu');

    if (mobileToggle && navMenu) {
        const menuIcon = mobileToggle.querySelector('.menu-icon');
        const closeIcon = mobileToggle.querySelector('.close-icon');

        mobileToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            navMenu.classList.toggle('active');

            // Toggle icons
            if (menuIcon && closeIcon) {
                menuIcon.classList.toggle('hidden');
                closeIcon.classList.toggle('hidden');
            }
        });

        // Close menu when clicking links
        const navLinks = navMenu.querySelectorAll('a');
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('active');
                if (menuIcon && closeIcon) {
                    menuIcon.classList.remove('hidden');
                    closeIcon.classList.add('hidden');
                }
            });
        });

        // Close menu when clicking anywhere outside
        document.addEventListener('click', (e) => {
            if (!navMenu.contains(e.target) && !mobileToggle.contains(e.target)) {
                navMenu.classList.remove('active');
                if (menuIcon && closeIcon) {
                    menuIcon.classList.remove('hidden');
                    closeIcon.classList.add('hidden');
                }
            }
        });
    }

    /* ==========================================================================
       PROJECT CARD TABS
       ========================================================================== */
    const tabButtons = document.querySelectorAll('.tab-btn');

    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const tabTargetId = button.getAttribute('data-tab');
            const card = button.closest('.project-card');

            // Deactivate all tab buttons and content in THIS card
            card.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
            card.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));

            // Activate clicked button and target tab content
            button.classList.add('active');
            const targetContent = card.querySelector(`#${tabTargetId}`);
            if (targetContent) {
                targetContent.classList.add('active');
            }
        });
    });

    /* ==========================================================================
       SCROLL-TRIGGERED REVEAL ANIMATION
       ========================================================================== */
    // Add scroll reveal classes to sections and cards dynamically
    const revealTargets = [
        'section:not(.hero)',
        '.about-text-content',
        '.about-strengths',
        '.timeline-content',
        '.skills-category-card',
        '.project-card',
        '.credential-item',
        '.contact-box'
    ];

    revealTargets.forEach(selector => {
        document.querySelectorAll(selector).forEach(el => {
            el.classList.add('scroll-reveal');
        });
    });

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                // Once animated, we don't need to observe it anymore
                revealObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    });

    document.querySelectorAll('.scroll-reveal').forEach(el => {
        revealObserver.observe(el);
    });

    /* ==========================================================================
       CONTACT FORM VALIDATION & SIMULATION
       ========================================================================== */
    const contactForm = document.getElementById('contact-form');
    const formFeedback = document.getElementById('form-feedback');

    if (contactForm && formFeedback) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();

            // Clear previous feedback classes
            formFeedback.className = 'form-feedback hidden';

            const submitBtn = contactForm.querySelector('.btn-submit');
            const btnSpan = submitBtn.querySelector('span');
            const originalBtnText = btnSpan.textContent;

            // Get form inputs
            const nameInput = document.getElementById('name').value.trim();
            const emailInput = document.getElementById('email').value.trim();
            const subjectInput = document.getElementById('subject').value.trim();
            const messageInput = document.getElementById('message').value.trim();

            if (!nameInput || !emailInput || !subjectInput || !messageInput) {
                formFeedback.textContent = 'Please fill out all required fields.';
                formFeedback.classList.add('error');
                formFeedback.classList.remove('hidden');
                return;
            }

            // Submit form to Formspree using fetch
            submitBtn.disabled = true;
            btnSpan.textContent = 'Sending...';

            const formspreeUrl = contactForm.action || 'https://formspree.io/f/mpqgpzrq';

            fetch(formspreeUrl, {
                method: 'POST',
                body: new FormData(contactForm),
                headers: {
                    'Accept': 'application/json'
                }
            })
                .then(response => {
                    if (response.ok) {
                        formFeedback.textContent = `Thank you, ${nameInput}! Your message has been sent successfully. I will get back to you soon.`;
                        formFeedback.className = 'form-feedback success';
                        contactForm.reset();
                    } else {
                        return response.json().then(data => {
                            if (data && data.errors) {
                                formFeedback.textContent = data.errors.map(error => error.message).join(', ');
                            } else {
                                formFeedback.textContent = 'Oops! There was a problem submitting your form. Please try again.';
                            }
                            formFeedback.className = 'form-feedback error';
                        });
                    }
                })
                .catch(error => {
                    formFeedback.textContent = 'Oops! There was a connection error. Please check your network and try again.';
                    formFeedback.className = 'form-feedback error';
                })
                .finally(() => {
                    submitBtn.disabled = false;
                    btnSpan.textContent = originalBtnText;
                });
        });
    }
});
