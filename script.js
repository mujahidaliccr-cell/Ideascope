document.addEventListener('DOMContentLoaded', () => {
    const analyzeBtn = document.getElementById('analyzeBtn');
    const ideaInput = document.getElementById('ideaInput');
    const dashboard = document.getElementById('dashboard');
    const app = document.getElementById('app');

    // Initialize Radar Chart
    let radarChart;

    const initRadarChart = (data = [65, 75, 70, 80, 60, 85]) => {
        const ctx = document.getElementById('radarChart').getContext('2d');

        if (radarChart) {
            radarChart.destroy();
        }

        radarChart = new Chart(ctx, {
            type: 'radar',
            data: {
                labels: ['Originality', 'Demand', 'Scalability', 'Tech', 'Profit', 'Viral'],
                datasets: [{
                    label: 'Idea Potential',
                    data: data,
                    backgroundColor: 'rgba(0, 242, 255, 0.2)',
                    borderColor: '#00f2ff',
                    borderWidth: 2,
                    pointBackgroundColor: '#00f2ff',
                    pointBorderColor: '#fff',
                    pointHoverBackgroundColor: '#fff',
                    pointHoverBorderColor: '#00f2ff'
                }]
            },
            options: {
                scales: {
                    r: {
                        angleLines: { color: 'rgba(255, 255, 255, 0.1)' },
                        grid: { color: 'rgba(255, 255, 255, 0.1)' },
                        pointLabels: { color: '#a0a0a0', font: { size: 12 } },
                        ticks: { display: false, stepSize: 20 },
                        suggestedMin: 0,
                        suggestedMax: 100
                    }
                },
                plugins: {
                    legend: { display: false }
                },
                responsive: true,
                maintainAspectRatio: true
            }
        });
    };

    const runAnalysis = async () => {
        const idea = ideaInput.value.trim();
        const country = document.getElementById('countryInput').value.trim();
        const city = document.getElementById('cityInput').value.trim();

        if (!idea) {
            alert('Please enter an idea to evaluate!');
            return;
        }

        // Animated transition to dashboard
        analyzeBtn.innerHTML = 'Analyzing Market in ' + (city || 'Global') + '... <i class="fas fa-spinner fa-spin"></i>';
        analyzeBtn.disabled = true;

        try {
            const response = await fetch('http://localhost:3000/api/analyze', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ idea, country, city })
            });

            if (!response.ok) throw new Error('API request failed');

            const data = await response.json();

            dashboard.classList.remove('hidden');
            window.scrollTo({
                top: dashboard.offsetTop - 100,
                behavior: 'smooth'
            });

            // Need to set aiInsight after animateResults because animateResults sets a random one
            animateResults(data.scores);

            // Render alternatives from backend
            const altContainer = document.getElementById('altPaths');
            altContainer.innerHTML = data.alternatives.map(alt => `
                <div class="path-item">
                    <div class="path-badge ${alt.theme}">${alt.title}</div>
                    <p>${alt.text}</p>
                </div>
            `).join('');

            document.getElementById('aiInsight').innerText = data.insight;
        } catch (error) {
            console.log('Falling back to local simulation due to:', error.message);
            // Fallback to local deterministic simulation if backend is not running
            simulateLocalAnalysis(idea, country, city);
        } finally {
            analyzeBtn.innerHTML = 'Analyze Potential <i class="fas fa-bolt"></i>';
            analyzeBtn.disabled = false;
        }
    };

    const simulateLocalAnalysis = (idea, country, city) => {
        dashboard.classList.remove('hidden');
        window.scrollTo({
            top: dashboard.offsetTop - 100,
            behavior: 'smooth'
        });

        // Mock Data Generation
        const scores = {
            originality: Math.floor(Math.random() * 40) + 60,
            demand: Math.floor(Math.random() * 40) + 55,
            competition: Math.floor(Math.random() * 50) + 30,
            scalability: Math.floor(Math.random() * 40) + 60,
            success: Math.floor(Math.random() * 30) + 65,
            location: city && country ? `${city}, ${country}` : (city || country || "Global")
        };

        // Animate progress bars and numbers
        animateResults(scores);
        generateAlternatives(idea, scores.location);
    };

    const generateAlternatives = (idea, location) => {
        const altContainer = document.getElementById('altPaths');

        const alternatives = [
            {
                title: "Platform Pivot",
                text: `Instead of a direct product, build a B2B SaaS platform for the ${location} market.`,
                theme: "neon-blue"
            },
            {
                title: "Vertical Integration",
                text: `Control the supply chain in ${location} to increase margins by 25%.`,
                theme: "neon-purple"
            },
            {
                title: "Strategic Partnership",
                text: `Partner with local ${location} tech hubs to scale 3x faster.`,
                theme: "neon-cyan"
            },
            {
                title: "Direct-to-Consumer",
                text: `Launch a subscription model specifically optimized for users in ${location}.`,
                theme: "neon-pink"
            }
        ];

        // Pick 2 random alternatives
        const shuffled = alternatives.sort(() => 0.5 - Math.random()).slice(0, 2);

        altContainer.innerHTML = shuffled.map(alt => `
            <div class="path-item">
                <div class="path-badge ${alt.theme}">${alt.title}</div>
                <p>${alt.text}</p>
            </div>
        `).join('');
    };

    const animateResults = (scores) => {
        // Animate progress bars
        document.querySelector('.neon-blue').style.width = scores.originality + '%';
        document.querySelector('.neon-purple').style.width = scores.demand + '%';
        document.querySelector('.neon-cyan').style.width = scores.competition + '%';
        document.querySelector('.neon-pink').style.width = scores.scalability + '%';

        // Animate percentage numbers
        animateNumber('score-originality', scores.originality);
        animateNumber('score-demand', scores.demand);
        animateNumber('score-competition', scores.competition);
        animateNumber('score-scalability', scores.scalability);
        animateNumber('successValue', scores.success);

        // Circular meter
        const circle = document.getElementById('successCircle');
        const radius = circle.r.baseVal.value;
        const circumference = 2 * Math.PI * radius;
        const offset = circumference - (scores.success / 100) * circumference;
        circle.style.strokeDashoffset = offset;

        // Radar chart update
        initRadarChart([
            scores.originality,
            scores.demand,
            scores.scalability,
            Math.floor(Math.random() * 30) + 70,
            Math.floor(Math.random() * 40) + 50,
            Math.floor(Math.random() * 50) + 40
        ]);

        // AI Insight text
        const insights = [
            "This idea has high viral potential with strong scalability markers.",
            "Market demand is surging in this sector. Focus on rapid execution.",
            "High competition detected. A unique value proposition is critical.",
            "Excellent monetization potential. Investors would be interested.",
            "Technically challenging but provides a significant moat once built."
        ];
        document.getElementById('aiInsight').innerText = insights[Math.floor(Math.random() * insights.length)];
    };

    const animateNumber = (id, target) => {
        let current = 0;
        const element = document.getElementById(id);
        const increment = target / 30;
        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                element.innerText = target + '%';
                clearInterval(timer);
            } else {
                element.innerText = Math.floor(current) + '%';
            }
        }, 30);
    };

    // Intersection Observer for Scroll Reveals
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('reveal-active');
            }
        });
    }, observerOptions);

    const revealElements = document.querySelectorAll('.feature-card, .step-card, .glass-card, .section-header, .comparison-container');
    revealElements.forEach(el => {
        el.classList.add('reveal-hidden');
        revealObserver.observe(el);
    });

    analyzeBtn.addEventListener('click', runAnalysis);

    // Auth Modal Logic
    const authModal = document.getElementById('authModal');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const authForm = document.getElementById('authForm');
    const toggleAuthLink = document.getElementById('toggleAuthLink');
    const toggleAuthText = document.getElementById('toggleAuthText');
    const modalTitle = document.getElementById('modalTitle');
    const modalSubtitle = document.getElementById('modalSubtitle');
    const authSubmitBtn = document.getElementById('authSubmitBtn');
    const nameFieldGroup = document.getElementById('nameFieldGroup');
    const nameInput = document.getElementById('nameInput');

    let isSignIn = true;

    const openModal = (e) => {
        if (e) e.preventDefault();
        authModal.classList.remove('hidden');
    };

    const closeModal = () => {
        authModal.classList.add('hidden');
    };

    const toggleAuthMode = () => {
        isSignIn = !isSignIn;
        if (isSignIn) {
            modalTitle.innerText = 'Welcome Back';
            modalSubtitle.innerText = 'Sign in to access advanced features';
            toggleAuthText.innerHTML = `Don't have an account? <span class="auth-link" id="toggleAuthLink">Sign Up</span>`;
            authSubmitBtn.innerText = 'Sign In';
            nameFieldGroup.style.display = 'none';
            nameInput.removeAttribute('required');
        } else {
            modalTitle.innerText = 'Create Account';
            modalSubtitle.innerText = 'Join IdeaScope AI today';
            toggleAuthText.innerHTML = `Already have an account? <span class="auth-link" id="toggleAuthLink">Sign In</span>`;
            authSubmitBtn.innerText = 'Sign Up';
            nameFieldGroup.style.display = 'flex';
            nameInput.setAttribute('required', 'true');
        }
        // Re-attach listener to dynamic element
        document.getElementById('toggleAuthLink').addEventListener('click', toggleAuthMode);
    };

    toggleAuthLink.addEventListener('click', toggleAuthMode);
    closeModalBtn.addEventListener('click', closeModal);
    authModal.addEventListener('click', (e) => {
        if (e.target === authModal) closeModal();
    });

    authForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const btnOriginalText = authSubmitBtn.innerText;
        authSubmitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
        authSubmitBtn.disabled = true;

        // Simulate network request
        setTimeout(() => {
            closeModal();
            authSubmitBtn.innerText = btnOriginalText;
            authSubmitBtn.disabled = false;
            authForm.reset();
            alert(isSignIn ? 'Successfully signed in!' : 'Account created successfully!');
        }, 1500);
    });

    // Wire up buttons
    document.querySelectorAll('.btn-outline, .btn-primary, .btn-glow').forEach(btn => {
        if (btn.id !== 'analyzeBtn' && btn.id !== 'authSubmitBtn') {
            btn.addEventListener('click', openModal);
        }
    });

    // Prevent default scrolling on empty # links
    document.querySelectorAll('a[href="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
        });
    });

    // Initial Radar Chart call with demo data
    initRadarChart();
});
