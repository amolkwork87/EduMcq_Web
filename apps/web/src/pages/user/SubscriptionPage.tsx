

// pages/user/SubscriptionPage.tsx
import React, { useState, useEffect } from 'react';
import { Button } from 'primereact/button';
import { Tag } from 'primereact/tag';
import { ProgressBar } from 'primereact/progressbar';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Skeleton } from 'primereact/skeleton';
import { Message } from 'primereact/message';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import '../../styles/Subscriptionpage.css';

// ---------- Types (same as before) ----------
interface Subscription {
  id: string;
  plan: 'free' | 'pro' | 'elite';
  status: string;
  amountPaise?: number;
  currency: string;
  startedAt: string;
  expiresAt?: string;
  cancelledAt?: string;
  autoRenew: boolean;
}

interface Usage {
  questionsUsed: number;
  questionsAllowed: number;
  quizzesTakenThisMonth: number;
}

interface BillingItem {
  id: string;
  date: string;
  plan: string;
  amount: string;
  status: string;
}

interface MySubscriptionResponse {
  current: Subscription;
  usage: Usage;
  billingHistory: BillingItem[];
}

interface Plan {
  id: 'free' | 'pro' | 'elite';
  name: string;
  price: number;
  period: string;
  features: string[];
  missing?: string[];
  popular?: boolean;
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
    id: 'elite',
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

const SubscriptionPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [data, setData] = useState<MySubscriptionResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [animateIn, setAnimateIn] = useState(false);
  const [hoveredPlan, setHoveredPlan] = useState<string | null>(null);

  const loadSubscription = async () => {
    setLoading(true);
    setError(null);
    try {
        const token = localStorage.getItem('auth_token'); // or from your auth context

      const res = await fetch('http://localhost:9000/api/subscriptions/me', {
  headers: { Authorization: `Bearer ${token}` },
        
      });
      if (!res.ok) throw new Error('Failed to load subscription details');
      const json: MySubscriptionResponse = await res.json();
      setData(json);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Unable to load subscription details');
      setData(null);
    } finally {
      setLoading(false);
      setAnimateIn(true);
    }
  };

  useEffect(() => {
    loadSubscription();
  }, []);

  const handleUpgrade = async (planId: 'pro' | 'elite') => {
    const plan = plans.find((p) => p.id === planId);
    if (!plan) return;

    setActionLoading(planId);
    try {
        const token = localStorage.getItem('auth_token'); // or from your auth context

      const res = await fetch('http://localhost:9000/api/subscriptions/create', {
        method: 'POST',
        //credentials: 'include',
        headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
        body: JSON.stringify({
          plan: planId,
          amountPaise: plan.price * 100,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || 'Upgrade failed');
      }

      await loadSubscription();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setActionLoading(null);
    }
  };

  const handleCancel = async () => {
    if (!window.confirm('Are you sure you want to cancel your subscription?')) return;

    setActionLoading('cancel');
    try {
        const token = localStorage.getItem('auth_token'); // or from your auth context

      const res = await fetch('http://localhost:9000/api/subscriptions/cancel', {
        method: 'POST',
        //credentials: 'include',
         headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || 'Cancel failed');
      }
      await loadSubscription();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setActionLoading(null);
    }
  };

  // Safe defaults when data failed to load
  const currentPlanId = data?.current.plan ?? 'free';
  const questionsUsed = data?.usage.questionsUsed ?? 0;
  const questionsAllowed = data?.usage.questionsAllowed ?? 100;
  const isUnlimited = questionsAllowed === -1;
  const usagePct = isUnlimited ? 0 : Math.min((questionsUsed / questionsAllowed) * 100, 100);

  const renewDate = data?.current.expiresAt
    ? new Date(data.current.expiresAt).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : null;

  return (
    <div className={`subscription-page ${animateIn ? 'fade-in' : ''}`}>
      {/* ========== HEADER (always visible) ========== */}
      <div className="subscription-header">
        <div className="header-content">
          <div className="header-text">
            <h1 className="subscription-title">Your Plan</h1>
            <p className="subscription-subtitle">Manage subscription, billing, and usage</p>
          </div>
          <div className="header-icon">
            <i className="pi pi-credit-card" />
          </div>
        </div>
      </div>

      {/* ========== CURRENT PLAN HERO (data dependent) ========== */}
      <div className={`current-plan-hero slide-up delay-1 ${animateIn ? 'show' : ''}`}>
        {error ? (
          <div className="p-4">
            <Message
              severity="warn"
              className="w-full"
              content={
                <div className="flex align-items-center justify-content-between w-full">
                  <span>{error}</span>
                  <Button
                    label="Retry"
                    icon="pi pi-refresh"
                    size="small"
                    text
                    onClick={loadSubscription}
                  />
                </div>
              }
            />
          </div>
        ) : (
          <div className="current-plan-container">
            <div className="current-plan-left">
              {loading ? (
                <Skeleton width="180px" height="2rem" className="mb-3" />
              ) : (
                <div className="plan-status-badge">
                  <Tag
                    value={currentPlanId === 'free' ? 'Free Tier' : 'Active Subscription'}
                    severity={currentPlanId === 'free' ? 'warning' : 'success'}
                    className="status-tag"
                  />
                </div>
              )}

              <h2 className="current-plan-name">
                {loading ? (
                  <Skeleton width="140px" />
                ) : (
                  `${plans.find((p) => p.id === currentPlanId)?.name ?? 'Starter'} Plan`
                )}
              </h2>

              {!loading && currentPlanId !== 'free' && renewDate && (
                <p className="renewal-info">
                  <i className="pi pi-calendar" />
                  Renews on <strong>{renewDate}</strong>
                </p>
              )}

              {!loading && currentPlanId !== 'free' && (
                <Button
                  label="Cancel Subscription"
                  icon="pi pi-times"
                  severity="secondary"
                  text
                  size="small"
                  loading={actionLoading === 'cancel'}
                  onClick={handleCancel}
                  className="cancel-btn"
                />
              )}
            </div>

            <div className="current-plan-right">
              <div className="usage-container">
                <div className="usage-header">
                  <span className="usage-label">Monthly Questions</span>
                  <span className="usage-count">
                    {loading ? (
                      <Skeleton width="80px" />
                    ) : isUnlimited ? (
                      <>
                        {questionsUsed} <span className="usage-total">/ Unlimited</span>
                      </>
                    ) : (
                      <>
                        {questionsUsed} <span className="usage-total">/ {questionsAllowed}</span>
                      </>
                    )}
                  </span>
                </div>

                {loading ? (
                  <Skeleton height="8px" className="mt-2" />
                ) : (
                  !isUnlimited && (
                    <ProgressBar
                      value={usagePct}
                      showValue={false}
                      className={`usage-progress ${usagePct >= 100 ? 'full' : ''} ${
                        usagePct >= 90 ? 'warning' : ''
                      }`}
                    />
                  )
                )}

                {!loading && !isUnlimited && (
                  <p className={usagePct >= 90 ? 'usage-warning' : 'usage-info'}>
                    <i
                      className={`pi ${
                        usagePct >= 90 ? 'pi-exclamation-triangle' : 'pi-info-circle'
                      }`}
                    />
                    {usagePct >= 90
                      ? 'Close to your monthly limit'
                      : `${questionsAllowed - questionsUsed} questions remaining`}
                  </p>
                )}

                {!loading && isUnlimited && (
                  <p className="usage-info">
                    <i className="pi pi-check-circle" />
                    Unlimited questions on your plan
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ========== BENEFITS (always visible) ========== */}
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

      {/* ========== PLANS (always visible) ========== */}
      <div className={`plans-section slide-up delay-3 ${animateIn ? 'show' : ''}`}>
        <div className="plans-header">
          <h2 className="plans-title">Choose Your Plan</h2>
          <p className="plans-subtitle">Upgrade anytime. Cancel anytime.</p>
        </div>

        <div className="plans-grid">
          {plans.map((plan) => {
            const isCurrent = !error && plan.id === currentPlanId;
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
                  <div className={`plan-gradient bg-gradient-to-br ${plan.color}`} />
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
                          ? 'Free Plan'
                          : `Upgrade to ${plan.name}`
                      }
                      className={`plan-button ${plan.popular ? 'popular' : ''}`}
                      disabled={isCurrent || loading || !!error}
                      loading={actionLoading === plan.id}
                      onClick={() => plan.id !== 'free' && handleUpgrade(plan.id)}
                      icon={isCurrent ? 'pi pi-check' : 'pi pi-arrow-right'}
                    />

                    {isCurrent && <p className="current-badge-text">You're on this plan</p>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ========== BILLING HISTORY (data dependent) ========== */}
      <div className={`billing-section slide-up delay-4 ${animateIn ? 'show' : ''}`}>
        <div className="billing-header">
          <h2 className="section-title">Billing History</h2>
        </div>

        {error ? (
          <Message
            severity="warn"
            text="Could not load billing history."
            className="w-full"
          />
        ) : loading ? (
          <Skeleton height="200px" />
        ) : !data?.billingHistory?.length ? (
          <div className="empty-billing">
            <i className="pi pi-inbox" />
            <p>No billing history yet</p>
          </div>
        ) : (
          <div className="billing-table-wrapper">
            <DataTable
              value={data.billingHistory}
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
                    {new Date(row.date).toLocaleDateString('en-IN')}
                  </span>
                )}
              />
              <Column
                field="plan"
                header="Plan"
                body={(row) => row.plan.toUpperCase()}
              />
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
            </DataTable>
          </div>
        )}
      </div>

      {/* ========== FAQ (always visible) ========== */}
      <div className={`faq-section slide-up delay-5 ${animateIn ? 'show' : ''}`}>
        <h2 className="section-title">FAQ</h2>
        <div className="faq-grid">
          <div className="faq-card">
            <h4>Can I change my plan later?</h4>
            <p>Yes, you can upgrade or downgrade anytime. Changes take effect immediately.</p>
          </div>
          <div className="faq-card">
            <h4>What happens if I cancel?</h4>
            <p>You'll retain access until the end of the current period and can re-subscribe anytime.</p>
          </div>
          <div className="faq-card">
            <h4>Do you offer refunds?</h4>
            <p>We offer a 7-day money-back guarantee if you're not satisfied.</p>
          </div>
          <div className="faq-card">
            <h4>Need help?</h4>
            <p>Contact support@edumcq.com or use the chat widget for instant help.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SubscriptionPage;