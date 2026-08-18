// pages/user/SubscriptionPage.tsx
import React, { useState, useEffect } from 'react';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { Tag } from 'primereact/tag';
import { ProgressBar } from 'primereact/progressbar';
import { Divider } from 'primereact/divider';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import '../../styles/Subscriptionpage.css';

interface Plan {
  id: string;
  name: string;
  price: number;
  period: string;
  features: string[];
  missing?: string[];
  popular?: boolean;
  current?: boolean;
  icon: string;
  color: string;
  description: string;
}

const plans: Plan[] = [
  {
    id: 'free',
    name: 'Starter',
    price: 0,
    period: '/month',
    description: 'Perfect for exploring',
    icon: 'pi-play-circle',
    color: 'from-blue-400 to-blue-600',
    features: [
      '100 Practice Questions/month',
      '5 Mock Tests',
      'Basic Analytics',
      'Community Support',
    ],
    missing: ['Unlimited Practice', 'Live Doubt Sessions', 'Advanced Reports'],
    current: true,
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 999,
    period: '/year',
    description: 'Most popular choice',
    icon: 'pi-bolt',
    color: 'from-purple-400 to-pink-600',
    features: [
      'Unlimited Practice Questions',
      '200+ Mock Tests',
      'Advanced Analytics',
      'Live Doubt Sessions',
      'Performance Reports',
      'Priority Support',
    ],
    popular: true,
  },
  {
    id: 'premium',
    name: 'Elite',
    price: 1999,
    period: '/year',
    description: 'For serious learners',
    icon: 'pi-star-fill',
    color: 'from-amber-400 to-orange-600',
    features: [
      'Everything in Pro',
      '1-on-1 Mentorship',
      'Personalized Study Plan',
      'Priority Doubt Resolution',
      'Certificate of Achievement',
      'Early Access to Features',
    ],
  },
];

const billingHistory = [
  { id: 1, date: '2026-07-15', plan: 'Pro', amount: '₹999', status: 'Paid' },
  { id: 2, date: '2026-01-10', plan: 'Pro', amount: '₹999', status: 'Paid' },
];

const SubscriptionPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [hoveredPlan, setHoveredPlan] = useState<string | null>(null);
  const [animateIn, setAnimateIn] = useState(false);

  useEffect(() => {
    // Trigger entrance animation
    setAnimateIn(true);
  }, []);

  const currentPlanId = user?.subscriptionStatus === 'active' ? 'pro' : 'free';
  const questionsUsed = user?.questionsUsedThisMonth ?? 42;
  const questionsAllowed = user?.totalQuestionsAllowed ?? 100;
  const usagePct = Math.min((questionsUsed / questionsAllowed) * 100, 100);
  const renewDate = '15 Aug 2027';

  const handleUpgrade = (planId: string) => {
    setSelectedPlan(planId);
    setTimeout(() => {
      console.log('Upgrade to:', planId);
      alert(`Redirecting to payment for ${planId.toUpperCase()} plan...`);
    }, 500);
  };

  const handleCancelSubscription = () => {
    if (window.confirm('Are you sure you want to cancel your subscription?')) {
      console.log('Cancel subscription');
      // TODO: call API
    }
  };

  return (
    <div className={`subscription-page ${animateIn ? 'fade-in' : ''}`}>
      {/* ========== HEADER ========== */}
      <div className="subscription-header">
        <div className="header-content">
          <div className="header-text">
            <h1 className="subscription-title">
              Your Plan
            </h1>
            <p className="subscription-subtitle">
              Manage subscription, billing, and usage
            </p>
          </div>
          <div className="header-icon">
            <i className="pi pi-credit-card" />
          </div>
        </div>
      </div>

      {/* ========== CURRENT PLAN HERO ========== */}
      <div className={`current-plan-hero slide-up delay-1 ${animateIn ? 'show' : ''}`}>
        <div className="current-plan-container">
          <div className="current-plan-left">
            <div className="plan-status-badge">
              <Tag
                value={currentPlanId === 'free' ? 'Free Tier' : 'Active Subscription'}
                severity={currentPlanId === 'free' ? 'warning' : 'success'}
                className="status-tag"
              />
            </div>
            <h2 className="current-plan-name">
              {currentPlanId === 'free' ? 'Starter' : 'Pro'} Plan
            </h2>
            {currentPlanId !== 'free' && (
              <p className="renewal-info">
                <i className="pi pi-calendar" />
                Renews on <strong>{renewDate}</strong>
              </p>
            )}
            {currentPlanId !== 'free' && (
              <Button
                label="Cancel Subscription"
                icon="pi pi-times"
                severity="secondary"
                text
                size="small"
                onClick={handleCancelSubscription}
                className="cancel-btn"
              />
            )}
          </div>

          <div className="current-plan-right">
            <div className="usage-container">
              <div className="usage-header">
                <span className="usage-label">Monthly Questions</span>
                <span className="usage-count">
                  {questionsUsed} <span className="usage-total">/ {questionsAllowed}</span>
                </span>
              </div>
              <ProgressBar
                value={usagePct}
                showValue={false}
                className={`usage-progress ${usagePct >= 100 ? 'full' : ''} ${usagePct >= 90 ? 'warning' : ''}`}
              />
              {usagePct >= 90 && (
                <p className="usage-warning">
                  <i className="pi pi-exclamation-triangle" />
                  Close to your monthly limit
                </p>
              )}
              {usagePct < 90 && (
                <p className="usage-info">
                  <i className="pi pi-info-circle" />
                  {questionsAllowed - questionsUsed} questions remaining
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ========== BENEFITS HIGHLIGHTS ========== */}
      <div className={`benefits-section slide-up delay-2 ${animateIn ? 'show' : ''}`}>
        <h3 className="section-subtitle">What's included</h3>
        <div className="benefits-grid">
          <div className="benefit-card">
            <div className="benefit-icon">
              <i className="pi pi-book" />
            </div>
            <div className="benefit-content">
              <h4>Practice Questions</h4>
              <p>Curated questions from all boards</p>
            </div>
          </div>
          <div className="benefit-card">
            <div className="benefit-icon">
              <i className="pi pi-chart-bar" />
            </div>
            <div className="benefit-content">
              <h4>Performance Analytics</h4>
              <p>Track progress over time</p>
            </div>
          </div>
          <div className="benefit-card">
            <div className="benefit-icon">
              <i className="pi pi-clock" />
            </div>
            <div className="benefit-content">
              <h4>Flexible Schedule</h4>
              <p>Learn at your own pace</p>
            </div>
          </div>
        </div>
      </div>

      {/* ========== PLANS SECTION ========== */}
      <div className={`plans-section slide-up delay-3 ${animateIn ? 'show' : ''}`}>
        <div className="plans-header">
          <h2 className="plans-title">Choose Your Plan</h2>
          <p className="plans-subtitle">Upgrade anytime. Cancel anytime.</p>
        </div>

        <div className="plans-grid">
          {plans.map((plan, index) => {
            const isCurrent = plan.id === currentPlanId;
            const isHovered = hoveredPlan === plan.id;

            return (
              <div
                key={plan.id}
                className={`plan-card-wrapper ${isCurrent ? 'current' : ''}`}
                onMouseEnter={() => setHoveredPlan(plan.id)}
                onMouseLeave={() => setHoveredPlan(null)}
              >
                {plan.popular && (
                  <div className="popular-badge">
                    <span>Most Popular</span>
                  </div>
                )}

                <div className={`plan-card ${isHovered && !isCurrent ? 'hovered' : ''}`}>
                  {/* Gradient Background */}
                  <div className={`plan-gradient bg-gradient-to-br ${plan.color}`} />

                  {/* Card Content */}
                  <div className="plan-content">
                    <div className="plan-header">
                      <div className="plan-icon-wrapper">
                        <i className={`pi ${plan.icon}`} />
                      </div>
                      <div className="plan-info">
                        <h3 className="plan-name">{plan.name}</h3>
                        <p className="plan-description">{plan.description}</p>
                      </div>
                    </div>

                    <div className="plan-pricing">
                      <div className="price-wrapper">
                        <span className="price-currency">₹</span>
                        <span className="price-amount">{plan.price}</span>
                      </div>
                      <span className="price-period">{plan.period}</span>
                    </div>

                    <div className="plan-features">
                      {plan.features.map((f) => (
                        <div key={f} className="feature-item">
                          <i className="pi pi-check" />
                          <span>{f}</span>
                        </div>
                      ))}
                      {plan.missing?.map((f) => (
                        <div key={f} className="feature-item missing">
                          <i className="pi pi-times" />
                          <span>{f}</span>
                        </div>
                      ))}
                    </div>

                    <Button
                      label={
                        isCurrent
                          ? 'Current Plan'
                          : plan.price === 0
                          ? 'Downgrade'
                          : `Upgrade to ${plan.name}`
                      }
                      className={`plan-button ${plan.popular ? 'popular' : ''}`}
                      disabled={isCurrent}
                      loading={selectedPlan === plan.id}
                      onClick={() => handleUpgrade(plan.id)}
                      icon={isCurrent ? 'pi pi-check' : 'pi pi-arrow-right'}
                    />

                    {isCurrent && (
                      <p className="current-badge-text">
                        You're on this plan
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ========== BILLING HISTORY ========== */}
      <div className={`billing-section slide-up delay-4 ${animateIn ? 'show' : ''}`}>
        <div className="billing-header">
          <h2 className="section-title">Billing History</h2>
          <Button
            label="Download Invoice"
            icon="pi pi-download"
            text
            size="small"
            onClick={() => console.log('Download invoice')}
          />
        </div>

        {billingHistory.length === 0 ? (
          <div className="empty-billing">
            <i className="pi pi-inbox" />
            <p>No billing history yet</p>
          </div>
        ) : (
          <div className="billing-table-wrapper">
            <DataTable
              value={billingHistory}
              size="small"
              stripedRows
              showGridlines
              responsiveLayout="scroll"
            >
              <Column
                field="date"
                header="Date"
                body={(row) => (
                  <span className="billing-date">
                    <i className="pi pi-calendar" />
                    {row.date}
                  </span>
                )}
              />
              <Column field="plan" header="Plan" />
              <Column
                field="amount"
                header="Amount"
                body={(row) => <span className="billing-amount">{row.amount}</span>}
              />
              <Column
                field="status"
                header="Status"
                body={(row) => (
                  <Tag value={row.status} severity="success" className="status-badge" />
                )}
              />
              <Column
                header="Action"
                body={() => (
                  <Button
                    icon="pi pi-download"
                    text
                    rounded
                    onClick={() => console.log('Download invoice')}
                  />
                )}
              />
            </DataTable>
          </div>
        )}
      </div>

      {/* ========== FAQ SECTION ========== */}
      <div className={`faq-section slide-up delay-5 ${animateIn ? 'show' : ''}`}>
        <h2 className="section-title">FAQ</h2>
        <div className="faq-grid">
          <div className="faq-card">
            <h4>Can I change my plan later?</h4>
            <p>Yes, you can upgrade or downgrade anytime. Changes take effect on your next billing cycle.</p>
          </div>
          <div className="faq-card">
            <h4>What happens if I cancel?</h4>
            <p>You'll retain access to your data and can re-subscribe anytime without losing your progress.</p>
          </div>
          <div className="faq-card">
            <h4>Do you offer refunds?</h4>
            <p>We offer a 7-day money-back guarantee if you're not satisfied with your subscription.</p>
          </div>
          <div className="faq-card">
            <h4>Need help?</h4>
            <p>Contact our support team at support@edumcq.com or use the chat widget for instant help.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SubscriptionPage;