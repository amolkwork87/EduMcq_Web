// pages/Landing/LandingPage.tsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { MegaMenu } from 'primereact/megamenu';
import { Dialog } from 'primereact/dialog';
import AuthModal from './Auth/AuthModal';
import type { AuthView } from './Auth/types';
import '../styles/LandingStyles.css';

const LandingPage: React.FC = () => {
  const navigate = useNavigate();

  // Auth Modal
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authInitialView, setAuthInitialView] = useState<AuthView>('phone');

  // Results Modal (kept separate)
  const [showResultsModal, setShowResultsModal] = useState(false);
  const [resultData, setResultData] = useState({
    rollNumber: '',
    examCode: '',
    email: '',
  });

  const openAuthModal = (view: AuthView = 'phone') => {
    setAuthInitialView(view);
    setShowAuthModal(true);
  };

  // Menu items
  const menuItems = [
    {
      label: 'Exams',
      icon: 'pi pi-file',
      items: [
        [
          {
            label: 'Popular Exams',
            items: [
              { label: 'IMO', icon: 'pi pi-cog' },
              { label: 'NEET', icon: 'pi pi-heart' },
              { label: 'GATE', icon: 'pi pi-cog' },
              { label: 'UPSC', icon: 'pi pi-flag' },
            ],
          },
          {
            label: 'School Exams',
            items: [
              { label: 'Class 10', icon: 'pi pi-graduation-cap' },
              { label: 'Class 12', icon: 'pi pi-graduation-cap' },
              { label: 'Olympiads', icon: 'pi pi-trophy' },
            ],
          },
        ],
        [
          {
            label: 'Practice',
            items: [
              { label: 'Mock Tests', icon: 'pi pi-file' },
              { label: 'Previous Papers', icon: 'pi pi-history' },
              { label: 'Topic Tests', icon: 'pi pi-book' },
            ],
          },
        ],
      ],
    },
    {
      label: 'Study Materials',
      icon: 'pi pi-book',
      items: [
        [
          {
            label: 'Resources',
            items: [
              { label: 'Video Lectures', icon: 'pi pi-video' },
              { label: 'E-books', icon: 'pi pi-book' },
              { label: 'Notes', icon: 'pi pi-pencil' },
              { label: 'Question Banks', icon: 'pi pi-database' },
            ],
          },
        ],
      ],
    },
    {
      label: 'Results',
      icon: 'pi pi-chart-bar',
      command: () => setShowResultsModal(true),
    },
    {
      label: 'Pricing',
      icon: 'pi pi-tag',
    },
    {
      label: 'Resources',
      icon: 'pi pi-info-circle',
      items: [
        [
          {
            label: 'Help',
            items: [
              { label: 'FAQ', icon: 'pi pi-question-circle' },
              { label: 'Blog', icon: 'pi pi-book' },
              { label: 'Contact', icon: 'pi pi-envelope' },
            ],
          },
        ],
      ],
    },
  ];

  const handleCheckResults = () => {
    console.log('Checking results:', resultData);
    // TODO: call API
    setShowResultsModal(false);
    navigate('/app/results');
  };

  return (
    <div className="landing-container">
      {/* ==================== NAVIGATION ==================== */}
      <nav className="landing-nav">
        <div className="nav-container">
          <div className="nav-brand">
            <div className="brand-icon">
              <i className="pi pi-graduation-cap" />
            </div>
            <span className="brand-name">EduMCQ</span>
          </div>

          <MegaMenu model={menuItems} className="nav-menu" />

          <div className="nav-actions">
            <Button
              label="Log In"
              className="p-button-outlined"
              onClick={() => openAuthModal('phone')}
            />
            <Button
              label="Start Free Trial"
              className="p-button-primary"
              onClick={() => openAuthModal('signup')}
            />
          </div>
        </div>
      </nav>

      {/* ==================== HERO ==================== */}
      <section className="hero-section">
        <div className="hero-container">
          <div className="hero-content">
            <div className="hero-badge">
              <i className="pi pi-star" />
              Trusted by 50,000+ Students
            </div>
            <h1 className="hero-title">
              Ace Your Exams with <br />
              <span>MCQ Practice</span>
            </h1>
            <p className="hero-subtitle">
              Practice thousands of MCQs, get instant feedback, track your progress,
              and crack competitive exams with personalized learning paths.
            </p>
            <div className="hero-actions">
              <Button
                label="Start Practicing Now"
                className="p-button-rounded p-button-lg"
                icon="pi pi-rocket"
                onClick={() => openAuthModal('signup')}
              />
              <Button
                label="View Demo"
                className="p-button-rounded p-button-outlined p-button-lg"
                icon="pi pi-play"
                onClick={() =>
                  document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })
                }
              />
            </div>
            <div className="hero-stats">
              <div className="stat-item">
                <span className="stat-number">50K+</span>
                <span className="stat-label">Active Students</span>
              </div>
              <div className="stat-item">
                <span className="stat-number">10K+</span>
                <span className="stat-label">Practice Questions</span>
              </div>
              <div className="stat-item">
                <span className="stat-number">95%</span>
                <span className="stat-label">Success Rate</span>
              </div>
              <div className="stat-item">
                <span className="stat-number">200+</span>
                <span className="stat-label">Exam Categories</span>
              </div>
            </div>
          </div>

          <div className="hero-image">
            <div className="hero-illustration">
              <div className="exam-card floating-card card-1">
                <div className="exam-icon"><i className="pi pi-file" /></div>
                <div className="exam-info">
                  <span className="exam-name">IMO</span>
                  <span className="exam-questions">50 MCQs</span>
                </div>
              </div>
              <div className="exam-card floating-card card-2">
                <div className="exam-icon"><i className="pi pi-chart-line" /></div>
                <div className="exam-info">
                  <span className="exam-name">Mock Test</span>
                  <span className="exam-questions">85% Score</span>
                </div>
              </div>
              <div className="exam-card floating-card card-3">
                <div className="exam-icon"><i className="pi pi-trophy" /></div>
                <div className="exam-info">
                  <span className="exam-name">Rank</span>
                  <span className="exam-questions">Top 10</span>
                </div>
              </div>
              <div className="exam-card floating-card card-4">
                <div className="exam-icon"><i className="pi pi-clock" /></div>
                <div className="exam-info">
                  <span className="exam-name">Time Saved</span>
                  <span className="exam-questions">2hrs/day</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== FEATURES ==================== */}
      <section id="features" className="features-section">
        <div className="section-container">
          <h2 className="section-title">Everything You Need to Excel</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon"><i className="pi pi-cog" /></div>
              <h3>Smart Practice</h3>
              <p>AI-powered question recommendations based on your performance and weak areas.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon"><i className="pi pi-file" /></div>
              <h3>Mock Tests</h3>
              <p>Real exam simulations with timer, marking scheme, and detailed performance analytics.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon"><i className="pi pi-chart-bar" /></div>
              <h3>Progress Tracking</h3>
              <p>Visualize your improvement with detailed reports and personalized insights.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon"><i className="pi pi-users" /></div>
              <h3>Expert Guidance</h3>
              <p>Get doubt resolution, video solutions, and tips from experienced educators.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== EXAM CATEGORIES ==================== */}
      <section className="exams-section">
        <div className="section-container">
          <h2 className="section-title">Popular Exam Categories</h2>
          <div className="exam-categories">
            <div className="exam-category">
              <div className="category-icon"><i className="pi pi-cog" /></div>
              <h4>Engineering</h4>
              <p>JEE Main, JEE Advanced, BITSAT, VITEEE</p>
              <span className="question-count">2,500+ Questions</span>
            </div>
            <div className="exam-category">
              <div className="category-icon"><i className="pi pi-heart" /></div>
              <h4>Medical</h4>
              <p>NEET, AIIMS, JIPMER, State Medical</p>
              <span className="question-count">3,000+ Questions</span>
            </div>
            <div className="exam-category">
              <div className="category-icon"><i className="pi pi-flag" /></div>
              <h4>Civil Services</h4>
              <p>UPSC Prelims, State PSC, NDA, CDS</p>
              <span className="question-count">2,000+ Questions</span>
            </div>
            <div className="exam-category">
              <div className="category-icon"><i className="pi pi-graduation-cap" /></div>
              <h4>School</h4>
              <p>Class 10, Class 12, Olympiads, NTSE</p>
              <span className="question-count">1,500+ Questions</span>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== HOW IT WORKS ==================== */}
      <section className="how-it-works">
        <div className="section-container">
          <h2 className="section-title">How It Works</h2>
          <div className="steps-container-horizontal">
            <div className="step-item">
              <div className="step-number">1</div>
              <div className="step-content">
                <h4>Choose Your Exam</h4>
                <p>Select from 200+ exam categories and create your learning path</p>
              </div>
              <div className="step-arrow"><i className="pi pi-arrow-right" /></div>
            </div>
            <div className="step-item">
              <div className="step-number">2</div>
              <div className="step-content">
                <h4>Practice Daily</h4>
                <p>Solve MCQs, take mock tests, and get instant feedback</p>
              </div>
              <div className="step-arrow"><i className="pi pi-arrow-right" /></div>
            </div>
            <div className="step-item">
              <div className="step-number">3</div>
              <div className="step-content">
                <h4>Track Progress</h4>
                <p>Monitor your improvement and focus on weak areas</p>
              </div>
              <div className="step-arrow"><i className="pi pi-arrow-right" /></div>
            </div>
            <div className="step-item">
              <div className="step-number">4</div>
              <div className="step-content">
                <h4>Crack Exam</h4>
                <p>Boost your confidence and ace your target exam</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== PRICING ==================== */}
      <section className="pricing-section">
        <div className="section-container">
          <h2 className="section-title">Choose Your Learning Plan</h2>
          <div className="pricing-grid">
            <div className="pricing-card">
              <h3>Free</h3>
              <div className="price">₹0<span>/year</span></div>
              <ul className="pricing-features">
                <li><i className="pi pi-check" /> 100+ Practice Questions</li>
                <li><i className="pi pi-check" /> 5 Mock Tests</li>
                <li><i className="pi pi-check" /> Basic Analytics</li>
                <li><i className="pi pi-times" style={{ color: '#ef4444' }} /> Live Doubt Sessions</li>
              </ul>
              <Button
                label="Start Free"
                className="p-button-outlined w-full"
                onClick={() => openAuthModal('signup')}
              />
            </div>

            <div className="pricing-card popular">
              <div className="popular-badge">Most Popular</div>
              <h3>Pro</h3>
              <div className="price">₹999<span>/year</span></div>
              <ul className="pricing-features">
                <li><i className="pi pi-check" /> Unlimited Practice Questions</li>
                <li><i className="pi pi-check" /> 200+ Mock Tests</li>
                <li><i className="pi pi-check" /> Advanced Analytics</li>
                <li><i className="pi pi-check" /> Live Doubt Sessions</li>
                <li><i className="pi pi-check" /> Performance Reports</li>
              </ul>
              <Button
                label="Start Free Trial"
                className="w-full"
                onClick={() => openAuthModal('signup')}
              />
              <div className="limited-offer">
                <i className="pi pi-tag" />
                <span>Limited Period: Save 40%</span>
              </div>
            </div>

            <div className="pricing-card">
              <h3>Premium</h3>
              <div className="price">₹1,999<span>/year</span></div>
              <ul className="pricing-features">
                <li><i className="pi pi-check" /> All Pro Features</li>
                <li><i className="pi pi-check" /> 1-on-1 Mentorship</li>
                <li><i className="pi pi-check" /> Personalized Study Plan</li>
                <li><i className="pi pi-check" /> Priority Doubt Resolution</li>
                <li><i className="pi pi-check" /> Interview Preparation</li>
                <li><i className="pi pi-check" /> Certificate of Achievement</li>
              </ul>
              <Button
                label="Start Free Trial"
                className="p-button-outlined w-full"
                onClick={() => openAuthModal('signup')}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ==================== TESTIMONIALS ==================== */}
      <section className="testimonials-section">
        <div className="section-container">
          <h2 className="section-title">Success Stories</h2>
          <div className="testimonials-grid">
            <div className="testimonial-card">
              <div className="testimonial-rating">
                {[...Array(5)].map((_, i) => (
                  <i key={i} className="pi pi-star" style={{ color: '#f59e0b' }} />
                ))}
              </div>
              <p>"EduMCQ helped me crack JEE Main with a 99.6 percentile. The mock tests were incredibly realistic!"</p>
              <div className="testimonial-author">
                <div className="author-avatar"><i className="pi pi-user" /></div>
                <div>
                  <div className="author-name">Priya Sharma</div>
                  <div className="author-exam">IIT Delhi, CSE</div>
                </div>
              </div>
            </div>

            <div className="testimonial-card">
              <div className="testimonial-rating">
                {[...Array(5)].map((_, i) => (
                  <i key={i} className="pi pi-star" style={{ color: '#f59e0b' }} />
                ))}
              </div>
              <p>"The AI-powered practice helped me identify my weak areas and improve my NEET score by 80 marks."</p>
              <div className="testimonial-author">
                <div className="author-avatar"><i className="pi pi-user" /></div>
                <div>
                  <div className="author-name">Rahul Verma</div>
                  <div className="author-exam">AIIMS Delhi, MBBS</div>
                </div>
              </div>
            </div>

            <div className="testimonial-card">
              <div className="testimonial-rating">
                {[...Array(5)].map((_, i) => (
                  <i key={i} className="pi pi-star" style={{ color: '#f59e0b' }} />
                ))}
              </div>
              <p>"Cleared UPSC Prelims in my first attempt. The daily practice and mock tests were game-changing."</p>
              <div className="testimonial-author">
                <div className="author-avatar"><i className="pi pi-user" /></div>
                <div>
                  <div className="author-name">Amit Kumar</div>
                  <div className="author-exam">IAS, Batch 2024</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== AUTH MODAL ==================== */}
      <AuthModal
        visible={showAuthModal}
        onHide={() => setShowAuthModal(false)}
        initialView={authInitialView}
      />

      {/* ==================== RESULTS MODAL ==================== */}
      <Dialog
        visible={showResultsModal}
        onHide={() => setShowResultsModal(false)}
        header="Check Your Results"
        className="login-dialog"
        style={{ width: '480px' }}
      >
        <div className="results-content">
          <p className="results-subtitle">
            Enter your details to check your exam results.
          </p>
          <div className="results-form">
            <div className="form-group">
              <label htmlFor="rollNumber">Roll Number</label>
              <InputText
                id="rollNumber"
                placeholder="Enter roll number"
                value={resultData.rollNumber}
                onChange={(e) =>
                  setResultData((prev) => ({ ...prev, rollNumber: e.target.value }))
                }
              />
            </div>
            <div className="form-group">
              <label htmlFor="examCode">Exam Code</label>
              <InputText
                id="examCode"
                placeholder="Enter exam code"
                value={resultData.examCode}
                onChange={(e) =>
                  setResultData((prev) => ({ ...prev, examCode: e.target.value }))
                }
              />
            </div>
            <div className="form-group">
              <label htmlFor="resultEmail">Email (Optional)</label>
              <InputText
                id="resultEmail"
                type="email"
                placeholder="Enter registered email"
                value={resultData.email}
                onChange={(e) =>
                  setResultData((prev) => ({ ...prev, email: e.target.value }))
                }
              />
            </div>
            <Button
              label="Check Results"
              className="w-full mt-2"
              icon="pi pi-search"
              onClick={handleCheckResults}
            />
            <div className="results-note">
              <small>
                Results will be sent to your registered email and phone number.
              </small>
            </div>
          </div>
        </div>
      </Dialog>
    </div>
  );
};

export default LandingPage;