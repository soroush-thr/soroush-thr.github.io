// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function() {
    // Initialize theme first to prevent flash
    initThemeToggle();
    // Initialize all functionality
    initNavigation();
    initScrollAnimations();
    initPublicationFilter();
    initContactForm();
    initServicesContactForm();
    initServiceButtons();
    initSmoothScrolling();
    initTypingEffect();
    initParallaxEffect();
    initExperienceClickable();
    initPublicationClickable();
});

// Navigation functionality
function initNavigation() {
    const navbar = document.getElementById('navbar');
    const navToggle = document.getElementById('nav-toggle');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    // Navbar scroll effect
    window.addEventListener('scroll', () => {
        if (window.scrollY > 100) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // Mobile menu toggle
    navToggle.addEventListener('click', () => {
        navMenu.classList.toggle('active');
        navToggle.classList.toggle('active');
    });

    // Close mobile menu when clicking on a link
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
            navToggle.classList.remove('active');
        });
    });

    // Active link highlighting for multi-page navigation
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    navLinks.forEach(link => {
        const linkHref = link.getAttribute('href');
        // Remove active class from all links
        link.classList.remove('active');
        // Check if current page matches the link
        if (linkHref === currentPage || (currentPage === '' && linkHref === 'index.html')) {
            link.classList.add('active');
        }
    });

    // Also handle scroll-based highlighting for single-page sections (if any)
    window.addEventListener('scroll', () => {
        let current = '';
        const sections = document.querySelectorAll('section[id]');
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (window.scrollY >= (sectionTop - 200)) {
                current = section.getAttribute('id');
            }
        });

        // Only update if we're on a page with hash navigation
        if (current && window.location.hash) {
            navLinks.forEach(link => {
                if (link.getAttribute('href') === `#${current}`) {
                    link.classList.add('active');
                }
            });
        }
    });
}

// Scroll animations
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate');
            }
        });
    }, observerOptions);

    // Add scroll animation to elements
    const animateElements = document.querySelectorAll('.research-item, .publication-item, .timeline-item, .project-card, .project-item.scroll-animate, .skill-category, .education-item, .highlight-item');
    animateElements.forEach(el => {
        if (!el.classList.contains('scroll-animate')) {
            el.classList.add('scroll-animate');
        }
        observer.observe(el);
    });
}

// Publication filter functionality
function initPublicationFilter() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    // Only filter categorized publications (leaves the Peer Review card alone)
    const publicationItems = document.querySelectorAll('.publication-item[data-category]');

    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Remove active class from all buttons
            filterButtons.forEach(btn => btn.classList.remove('active'));
            // Add active class to clicked button
            button.classList.add('active');

            const filter = button.getAttribute('data-filter');

            publicationItems.forEach(item => {
                if (filter === 'all' || item.getAttribute('data-category') === filter) {
                    item.style.display = 'block';
                    item.style.animation = 'fadeInUp 0.5s ease-out';
                } else {
                    item.style.display = 'none';
                }
            });
        });
    });
}

// Contact form functionality with EmailJS and CAPTCHA
function initContactForm() {
    const contactForm = document.getElementById('contactForm');
    // If there's no contact form on this page, do nothing
    if (!contactForm) return;
    
    // Initialize EmailJS with your public key
    emailjs.init('vrr9yGdiscV3Bvko8');
    
    // Initialize CAPTCHA
    initCaptcha();
    
    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Get form data
        const formData = new FormData(contactForm);
        const name = formData.get('name');
        const email = formData.get('email');
        const subject = formData.get('subject');
        const message = formData.get('message');
        const captchaAnswer = parseInt(formData.get('captcha'));
        
        // Simple validation
        if (!name || !email || !subject || !message) {
            showNotification('Please fill in all fields.', 'error');
            return;
        }
        
        if (!isValidEmail(email)) {
            showNotification('Please enter a valid email address.', 'error');
            return;
        }
        
        // CAPTCHA validation
        if (!validateCaptcha(captchaAnswer)) {
            showNotification('Please solve the math problem correctly.', 'error');
            generateNewCaptcha();
            return;
        }
        
        // Prepare email template parameters
        const templateParams = {
            from_name: name,
            from_email: email,
            email: email,
            service_interest: subject || 'General contact',
            subject: subject,
            message: message
        };
        
        // Show loading state
        const submitBtn = contactForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
        submitBtn.disabled = true;
        
        // Send email using EmailJS
        emailjs.send('service_eqhc7s4', 'template_6fxliuh', templateParams)
            .then(function(response) {
                showNotification('Thank you for your message! I\'ll get back to you soon.', 'success');
                contactForm.reset();
                generateNewCaptcha(); // Generate new CAPTCHA after successful submission
            }, function(error) {
                showNotification('Sorry, there was an error sending your message. Please try again or contact me directly.', 'error');
                console.error('EmailJS error:', error);
            })
            .finally(function() {
                // Reset button state
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            });
    });
}

// Services contact form functionality with EmailJS
function initServicesContactForm() {
    const servicesContactForm = document.getElementById('servicesContactForm');
    if (!servicesContactForm) return; // Exit if form doesn't exist on this page
    
    // Check if EmailJS is loaded
    if (typeof emailjs === 'undefined') {
        console.warn('EmailJS is not loaded. Please include the EmailJS script.');
        return;
    }
    
    // Initialize EmailJS with your public key (same as contact form)
    try {
        emailjs.init('vrr9yGdiscV3Bvko8');
    } catch (e) {
        console.warn('EmailJS already initialized or error:', e);
    }
    
    // Initialize simple "I'm not a robot" math check
    initServicesCaptcha();
    
    servicesContactForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Get form data
        const formData = new FormData(servicesContactForm);
        const name = formData.get('name');
        const email = formData.get('email');
        const service = formData.get('service');
        const message = formData.get('message');
        const captchaRaw = formData.get('services_captcha');
        const captchaValue = captchaRaw !== null ? parseInt(captchaRaw, 10) : NaN;
        
        // Simple validation
        if (!name || !email || !service || !message) {
            showNotification('Please fill in all fields.', 'error');
            return;
        }
        
        if (!isValidEmail(email)) {
            showNotification('Please enter a valid email address.', 'error');
            return;
        }
        
        // CAPTCHA validation for services form
        if (!validateServicesCaptcha(captchaValue)) {
            showNotification('Please confirm you are not a robot by solving the small math question.', 'error');
            generateNewServicesCaptcha();
            const captchaInput = document.getElementById('services-captcha');
            if (captchaInput) {
                captchaInput.value = '';
                captchaInput.focus();
            }
            return;
        }
        
        // Prepare email template parameters
        const templateParams = {
            from_name: name,
            from_email: email,
            email: email,
            service_interest: service,
            message: message,
            subject: `Service Inquiry: ${service}`
        };
        
        // Show loading state
        const submitBtn = servicesContactForm.querySelector('button[type="submit"]');
        const originalHTML = submitBtn.innerHTML;
        
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
        submitBtn.disabled = true;
        
        // Send email using EmailJS
        emailjs.send('service_eqhc7s4', 'template_6fxliuh', templateParams)
            .then(function(response) {
                showNotification('Thank you for your inquiry! I\'ll get back to you within 24 hours.', 'success');
                servicesContactForm.reset();
            }, function(error) {
                showNotification('Sorry, there was an error sending your message. Please try again or contact me directly at soroush.thr@gmail.com', 'error');
                console.error('EmailJS error:', error);
            })
            .finally(function() {
                // Reset button state
                submitBtn.innerHTML = originalHTML;
                submitBtn.disabled = false;
            });
    });
}

// Link service cards to services form
function initServiceButtons() {
    const servicesContactForm = document.getElementById('servicesContactForm');
    const serviceSelect = document.getElementById('services-service');
    if (!servicesContactForm || !serviceSelect) return;

    const buttons = document.querySelectorAll('.service-card .service-btn');

    buttons.forEach(button => {
        button.addEventListener('click', function(e) {
            // Don't let the button move focus away before we set the value
            e.preventDefault();

            const card = this.closest('.service-card');
            if (!card) return;

            const titleEl = card.querySelector('.service-title');
            const title = titleEl ? titleEl.textContent.trim() : '';
            if (!title) return;

            // Try to match option by value or visible text
            let matched = false;
            Array.from(serviceSelect.options).forEach(option => {
                const optText = option.text.trim();
                const optValue = (option.value || '').trim();
                if (!matched && (optText === title || optValue === title)) {
                    serviceSelect.value = option.value;
                    matched = true;
                }
            });

            // Scroll to the form so the user can continue
            document.getElementById('services-contact')?.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        });
    });
}

// CAPTCHA functionality
let captchaAnswer = 0;

function initCaptcha() {
    generateNewCaptcha();
    
    // Add refresh button functionality
    const refreshBtn = document.getElementById('refresh-captcha');
    refreshBtn.addEventListener('click', generateNewCaptcha);
}

function generateNewCaptcha() {
    const num1 = Math.floor(Math.random() * 10) + 1;
    const num2 = Math.floor(Math.random() * 10) + 1;
    const operations = ['+', '-', '*'];
    const operation = operations[Math.floor(Math.random() * operations.length)];
    
    let question = '';
    let answer = 0;
    
    switch(operation) {
        case '+':
            question = `${num1} + ${num2}`;
            answer = num1 + num2;
            break;
        case '-':
            // Ensure positive result
            const larger = Math.max(num1, num2);
            const smaller = Math.min(num1, num2);
            question = `${larger} - ${smaller}`;
            answer = larger - smaller;
            break;
        case '*':
            question = `${num1} × ${num2}`;
            answer = num1 * num2;
            break;
    }
    
    document.getElementById('captcha-question').textContent = question;
    captchaAnswer = answer;
    
    // Clear the input field
    document.getElementById('captcha').value = '';
}

function validateCaptcha(userAnswer) {
    return userAnswer === captchaAnswer;
}

// Simple math CAPTCHA for services form ("I'm not a robot")
let servicesCaptchaAnswer = 0;

function initServicesCaptcha() {
    // Elements only exist on services page
    const questionEl = document.getElementById('services-captcha-question');
    const refreshBtn = document.getElementById('services-refresh-captcha');
    if (!questionEl || !refreshBtn) return;

    generateNewServicesCaptcha();
    refreshBtn.addEventListener('click', generateNewServicesCaptcha);
}

function generateNewServicesCaptcha() {
    const questionEl = document.getElementById('services-captcha-question');
    if (!questionEl) return;

    const num1 = Math.floor(Math.random() * 5) + 1; // 1–6
    const num2 = Math.floor(Math.random() * 5) + 1;
    const question = `${num1} + ${num2}`;
    servicesCaptchaAnswer = num1 + num2;

    questionEl.textContent = question;
}

function validateServicesCaptcha(userAnswer) {
    return typeof userAnswer === 'number' && !Number.isNaN(userAnswer) && userAnswer === servicesCaptchaAnswer;
}

// Email validation
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Notification system
function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notification => notification.remove());
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i>
            <span>${message}</span>
            <button class="notification-close">&times;</button>
        </div>
    `;
    
    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#4CAF50' : type === 'error' ? '#f44336' : '#2196F3'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 10px;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
        z-index: 10000;
        transform: translateX(100%);
        transition: transform 0.3s ease-out;
        max-width: 400px;
    `;
    
    // Add to document
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Close button functionality
    const closeBtn = notification.querySelector('.notification-close');
    closeBtn.addEventListener('click', () => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => notification.remove(), 300);
    });
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => notification.remove(), 300);
        }
    }, 5000);
}

// Smooth scrolling for anchor links (only on same page)
function initSmoothScrolling() {
    const links = document.querySelectorAll('a[href^="#"]');
    
    links.forEach(link => {
        link.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            
            // Only prevent default and scroll if target is on same page
            if (targetSection) {
                e.preventDefault();
                const offsetTop = targetSection.offsetTop - 70; // Account for fixed navbar
                
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
            // If target doesn't exist, let browser handle navigation normally
        });
    });
}

// Typing effect for hero title
function initTypingEffect() {
    const titleElement = document.querySelector('.hero-title .highlight');
    if (!titleElement) return;
    
    const text = titleElement.textContent;
    titleElement.textContent = '';
    
    let i = 0;
    const typeWriter = () => {
        if (i < text.length) {
            titleElement.textContent += text.charAt(i);
            i++;
            setTimeout(typeWriter, 100);
        }
    };
    
    // Start typing effect after a short delay
    setTimeout(typeWriter, 1000);
}

// Parallax effect for hero section
function initParallaxEffect() {
    const hero = document.querySelector('.hero');
    if (!hero) return;
    
    window.addEventListener('scroll', () => {
        const scrolled = window.pageYOffset;
        const rate = scrolled * -0.5;
        
        hero.style.transform = `translateY(${rate}px)`;
    });
}

// Skill bars animation
function animateSkillBars() {
    const skillBars = document.querySelectorAll('.skill-bar');
    
    skillBars.forEach(bar => {
        const width = bar.getAttribute('data-width');
        bar.style.width = width + '%';
    });
}

// Counter animation for statistics
function animateCounters() {
    const counters = document.querySelectorAll('.stat-number');
    
    counters.forEach(counter => {
        const target = parseInt(counter.textContent.replace(/[^\d]/g, ''));
        const suffix = counter.textContent.includes('%') ? '%' : (counter.textContent.includes('+') ? '+' : '');
        const increment = target / 100;
        let current = 0;

        const updateCounter = () => {
            current += increment;
            if (current < target) {
                counter.textContent = Math.ceil(current) + suffix;
                requestAnimationFrame(updateCounter);
            } else {
                counter.textContent = target + suffix;
            }
        };

        updateCounter();
    });
}

// Intersection Observer for counter animation
const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            animateCounters();
            counterObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.5 });

// Observe hero stats section
const heroStats = document.querySelector('.hero-stats');
if (heroStats) {
    counterObserver.observe(heroStats);
}

// Theme toggle functionality
function initThemeToggle() {
    const themeToggle = document.getElementById('theme-toggle');
    const themeIcon = document.getElementById('theme-icon');
    if (!themeToggle || !themeIcon) return;
    
    // Get saved theme or default to dark (default)
    const savedTheme = localStorage.getItem('theme') || 'dark';
    const html = document.documentElement;
    
    // Apply saved theme
    if (savedTheme === 'light') {
        html.setAttribute('data-theme', 'light');
        themeIcon.classList.remove('fa-moon');
        themeIcon.classList.add('fa-sun');
    } else {
        html.setAttribute('data-theme', 'dark');
        themeIcon.classList.remove('fa-sun');
        themeIcon.classList.add('fa-moon');
    }
    
    // Toggle theme on button click
    themeToggle.addEventListener('click', () => {
        const currentTheme = html.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        html.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        
        // Update icon
        if (newTheme === 'light') {
            themeIcon.classList.remove('fa-moon');
            themeIcon.classList.add('fa-sun');
        } else {
            themeIcon.classList.remove('fa-sun');
            themeIcon.classList.add('fa-moon');
        }
    });
}

// Lazy loading for images
function initLazyLoading() {
    const images = document.querySelectorAll('img[data-src]');
    
    const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.classList.remove('lazy');
                imageObserver.unobserve(img);
            }
        });
    });
    
    images.forEach(img => imageObserver.observe(img));
}

// Performance optimization: Debounce scroll events
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Optimized scroll handler
const optimizedScrollHandler = debounce(() => {
    // Scroll-based animations and effects
    const scrolled = window.pageYOffset;
    const parallaxElements = document.querySelectorAll('.parallax');
    
    parallaxElements.forEach(element => {
        const speed = element.dataset.speed || 0.5;
        const yPos = -(scrolled * speed);
        element.style.transform = `translateY(${yPos}px)`;
    });
}, 10);

window.addEventListener('scroll', optimizedScrollHandler);

// Keyboard navigation support
document.addEventListener('keydown', (e) => {
    // ESC key closes mobile menu
    if (e.key === 'Escape') {
        const navMenu = document.getElementById('nav-menu');
        const navToggle = document.getElementById('nav-toggle');
        navMenu.classList.remove('active');
        navToggle.classList.remove('active');
    }
});

// Print styles
window.addEventListener('beforeprint', () => {
    document.body.classList.add('printing');
});

window.addEventListener('afterprint', () => {
    document.body.classList.remove('printing');
});

// Service Worker registration (for future PWA features)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('SW registered: ', registration);
            })
            .catch(registrationError => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}

// Error handling
window.addEventListener('error', (e) => {
    console.error('JavaScript error:', e.error);
});

// Analytics tracking (placeholder for future implementation)
function trackEvent(category, action, label) {
    // Placeholder for analytics tracking
    console.log(`Analytics: ${category} - ${action} - ${label}`);
}

// Track form submissions
document.addEventListener('submit', (e) => {
    if (e.target.id === 'contactForm') {
        trackEvent('Form', 'Submit', 'Contact Form');
    }
});

// Track external link clicks
document.addEventListener('click', (e) => {
    if (e.target.tagName === 'A' && e.target.hostname !== window.location.hostname) {
        trackEvent('External Link', 'Click', e.target.href);
    }
});

// Initialize all additional features
initLazyLoading();

// Experience section clickable functionality - SIMPLE VERSION
function initExperienceClickable() {
    function setupClickable() {
        const items = document.querySelectorAll('.timeline-content.clickable');
        
        items.forEach(function(item) {
            // Remove any existing handlers
            item.onclick = null;
            
            // Use onclick so repeated calls from setTimeout don't stack handlers
            item.onclick = function(e) {
                e.preventDefault();
                e.stopPropagation();

                var isExpanded = this.classList.contains('expanded');

                // Toggle the expanded class
                if (isExpanded) {
                    this.classList.remove('expanded');
                } else {
                    this.classList.add('expanded');
                }

                // Update text
                var span = this.querySelector('.click-indicator span');
                if (span) {
                    span.textContent = this.classList.contains('expanded')
                        ? 'Click to hide details'
                        : 'Click to view details';
                }
            };
        });
    }
    
    // Try immediately
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', setupClickable);
    } else {
        setupClickable();
    }
    
    // Also try after a short delay as fallback
    setTimeout(setupClickable, 500);
}

// Publication section clickable functionality - SIMPLE VERSION (matching experience)
function initPublicationClickable() {
    function setupClickable() {
        const items = document.querySelectorAll('.publication-item.clickable');
        
        items.forEach(function(item) {
            // Remove any existing handlers
            item.onclick = null;
            
            // Use onclick so repeated calls from setTimeout don't stack handlers
            item.onclick = function(e) {
                // Don't prevent default if clicking on a link
                if (e.target.closest('.publication-link')) {
                    return;
                }

                e.preventDefault();
                e.stopPropagation();

                this.classList.toggle('expanded');
                var span = this.querySelector('.click-indicator span');
                if (span) {
                    span.textContent = this.classList.contains('expanded')
                        ? 'Click to hide details'
                        : 'Click to view details';
                }
            };
        });
    }
    
    // Try immediately
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', setupClickable);
    } else {
        setupClickable();
    }
    
    // Also try after a short delay as fallback
    setTimeout(setupClickable, 500);
}
