// pages/user/ProfileSettingsPage.tsx
import React, { useState, useEffect, useRef } from 'react';
import { TabView, TabPanel } from 'primereact/tabview';
import { Card } from 'primereact/card';
import { InputText } from 'primereact/inputtext';
import { Password } from 'primereact/password';
import { Button } from 'primereact/button';
import { Avatar } from 'primereact/avatar';
import { Dropdown } from 'primereact/dropdown';
import { MultiSelect } from 'primereact/multiselect';
import { Accordion, AccordionTab } from 'primereact/accordion';
import { Message } from 'primereact/message';
import { Toast } from 'primereact/toast';
import { Skeleton } from 'primereact/skeleton';
import { useAuth } from '../../context/AuthContext';
import { apiClient } from '../../services/apiClient';

interface ProfileForm {
  name: string;
  email: string;
  phone: string;
  schoolName: string;
  classStandard: string | null;
  targetExamId: string | null;
  learningGoal: string;
  boards: string[];
  exams: string[];
}

const ProfileSettingsPage: React.FC = () => {
  const { user, changePassword, isLoading: authLoading, refreshUser } = useAuth();
  const toast = useRef<Toast>(null);

  const [pageLoading, setPageLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPrefs, setSavingPrefs] = useState(false);

  const [profile, setProfile] = useState<ProfileForm>({
    name: '',
    email: '',
    phone: '',
    schoolName: '',
    classStandard: null,
    targetExamId: null,
    learningGoal: '',
    boards: [],
    exams: [],
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  // ---------- Options ----------
  const boardOptions = [
    { label: 'CBSE', value: 'CBSE' },
    { label: 'ICSE', value: 'ICSE' },
    { label: 'State Board', value: 'State' },
    { label: 'IB', value: 'IB' },
  ];

  const examOptions = [
    { label: 'JEE Main', value: 'JEE_Main' },
    { label: 'JEE Advanced', value: 'JEE_Advanced' },
    { label: 'NEET', value: 'NEET' },
    { label: 'Olympiads', value: 'Olympiad' },
    { label: 'CUET', value: 'CUET' },
    { label: 'Board Exams', value: 'Board' },
  ];

  const classOptions = [
    { label: 'Class 1', value: '1' },
    { label: 'Class 2', value: '2' },
    { label: 'Class 3', value: '3' },
    { label: 'Class 4', value: '4' },
    { label: 'Class 5', value: '5' },
    { label: 'Class 6', value: '6' },
    { label: 'Class 7', value: '7' },
    { label: 'Class 8', value: '8' },
    { label: 'Class 9', value: '9' },
    { label: 'Class 10', value: '10' },
    { label: 'Class 11', value: '11' },
    { label: 'Class 12', value: '12' },
    { label: 'Dropper / Repeater', value: 'dropper' },
  ];

  // ---------- FAQ ----------
  const faqs = [
    {
      question: 'How do I reset my password?',
      answer:
        'Go to the login screen → click “Forgot password?” → enter your email. You will receive a reset link within a few minutes.',
    },
    {
      question: 'What is the difference between Free and Pro plans?',
      answer:
        'Free plan gives limited practice questions and mock tests. Pro unlocks unlimited practice, advanced analytics, live doubt sessions and performance reports.',
    },
    {
      question: 'Can I change my selected curriculum later?',
      answer:
        'Yes. Come back to this page anytime, update your boards/exams and click Save Preferences.',
    },
    {
      question: 'How is my progress calculated?',
      answer:
        'We track accuracy, time spent, topic-wise performance and consistency. The more quizzes you complete, the better the recommendations become.',
    },
    {
      question: 'How do I contact support?',
      answer:
        'You can email us at support@edumcq.com or use the contact form at the bottom of this Help tab. We usually reply within 24 hours.',
    },
  ];

  // ---------- Load data ----------
  useEffect(() => {
    const load = async () => {
      setPageLoading(true);
      try {
        const { data } = await apiClient.get<ProfileForm>('/users/me');

        setProfile({
          name: data.name ?? '',
          email: data.email ?? '',
          phone: data.phone ?? '',
          schoolName: data.schoolName ?? '',
          classStandard: data.classStandard ?? null,
          targetExamId: data.targetExamId ??  null,
          learningGoal:  data.learningGoal ?? '',
          boards:  data.boards ?? [],
          exams:  data.exams ?? [],
        });
      } catch {
        // Fallback to AuthContext
        if (user) {
          setProfile((prev) => ({
            ...prev,
            name: user.name || '',
            email: user.email || '',
            phone: user.phone || '',
            schoolName: user.schoolName || '',
          }));
        }
        toast.current?.show({
          severity: 'warn',
          summary: 'Could not refresh profile',
          detail: 'Showing cached data. Some fields may be outdated.',
          life: 4000,
        });
      } finally {
        setPageLoading(false);
      }
    };

    load();
  }, []);

  // ---------- Save Profile (name, phone, school, class, exam, preferences) ----------
  const handleProfileSave = async () => {
    setSavingProfile(true);
    try {
      await apiClient.put('/users/me', {
        name: profile.name,
        phone: profile.phone,
        schoolName: profile.schoolName,
        classStandard: profile.classStandard,
        targetExamId: profile.targetExamId,
        preferences: {
          boards: profile.boards,
          exams: profile.exams,
          learning_goal: profile.learningGoal,
        },
      });

      if (refreshUser) await refreshUser();

      toast.current?.show({
        severity: 'success',
        summary: 'Profile Updated',
        detail: 'Your profile has been saved successfully',
        life: 3000,
      });
    } catch (err: any) {
      toast.current?.show({
        severity: 'error',
        summary: 'Save failed',
        detail: err?.response?.data?.message || 'Unable to update profile',
        life: 4000,
      });
    } finally {
      setSavingProfile(false);
    }
  };

  // ---------- Save Preferences only ----------
  const handlePreferencesSave = async () => {
    setSavingPrefs(true);
    try {
      await apiClient.put('/users/me', {
        classStandard: profile.classStandard,
        targetExamId: profile.targetExamId,
        preferences: {
          boards: profile.boards,
          exams: profile.exams,
          learning_goal: profile.learningGoal,
        },
      });

      toast.current?.show({
        severity: 'success',
        summary: 'Preferences Saved',
        detail: 'Your learning preferences have been updated',
        life: 3000,
      });
    } catch (err: any) {
      toast.current?.show({
        severity: 'error',
        summary: 'Save failed',
        detail: err?.response?.data?.message || 'Unable to update preferences',
        life: 4000,
      });
    } finally {
      setSavingPrefs(false);
    }
  };

  // ---------- Password ----------
  const handlePasswordChange = async () => {
    if (!passwordForm.currentPassword || !passwordForm.newPassword || !passwordForm.confirmPassword) {
      toast.current?.show({
        severity: 'warn',
        summary: 'Missing details',
        detail: 'Enter your current password and both new password fields',
        life: 3000,
      });
      return;
    }
    if (passwordForm.newPassword.length < 8) {
      toast.current?.show({
        severity: 'warn',
        summary: 'Password too short',
        detail: 'Your new password must be at least 8 characters',
        life: 3000,
      });
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.current?.show({
        severity: 'warn',
        summary: 'Passwords do not match',
        detail: 'Check the new password fields and try again',
        life: 3000,
      });
      return;
    }

    try {
      await changePassword(passwordForm);
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      toast.current?.show({
        severity: 'success',
        summary: 'Password Updated',
        detail: 'Your password has been changed successfully',
        life: 3000,
      });
    } catch (err) {
      toast.current?.show({
        severity: 'error',
        summary: 'Password update failed',
        detail: err instanceof Error ? err.message : 'Unable to change your password',
        life: 4000,
      });
    }
  };

  const handleContactSupport = () => {
    toast.current?.show({
      severity: 'info',
      summary: 'Support',
      detail: 'Support form will be available soon. Meanwhile email support@edumcq.com',
      life: 4000,
    });
  };

  // ---------- Render ----------
  if (pageLoading) {
    return (
      <div className="p-4 max-w-4xl mx-auto">
        <Skeleton height="2rem" className="mb-3" />
        <Skeleton height="400px" />
      </div>
    );
  }

  const avatarLabel = profile.name
    ? profile.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .substring(0, 2)
        .toUpperCase()
    : 'U';

  return (
    <div className="p-4 max-w-4xl mx-auto">
      <Toast ref={toast} />

      <p className="text-color-secondary mt-1 mb-4">
        Manage your account, learning preferences and get help
      </p>

      <TabView>
        {/* ==================== PROFILE ==================== */}
        <TabPanel header="Profile" leftIcon="pi pi-user mr-2">
          <Card className="shadow-1">
            <div className="flex align-items-center gap-4 mb-4">
              <Avatar
                label={avatarLabel}
                size="xlarge"
                shape="circle"
                className="bg-primary text-white"
              />
              <div>
                <h3 className="m-0 mb-1">{profile.name || 'Your Name'}</h3>
                <p className="text-color-secondary m-0 text-sm">{profile.email}</p>
                <Button
                  label="Change Avatar"
                  icon="pi pi-camera"
                  className="p-button-text p-button-sm mt-2"
                  disabled
                />
              </div>
            </div>

            <div className="field mt-4">
              <label htmlFor="name">Full Name</label>
              <InputText
                id="name"
                value={profile.name}
                onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
                className="w-full"
                placeholder="Your full name"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="field">
                <label htmlFor="email">Email</label>
                <InputText id="email" value={profile.email} disabled className="w-full" />
                <small className="text-color-secondary">Email cannot be changed</small>
              </div>

              <div className="field">
                <label htmlFor="phone">Phone</label>
                <InputText
                  id="phone"
                  value={profile.phone}
                  onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))}
                  className="w-full"
                  placeholder="+91 98765 43210"
                />
              </div>

              <div className="field md:col-span-2">
                <label htmlFor="school">School / College Name</label>
                <InputText
                  id="school"
                  value={profile.schoolName}
                  onChange={(e) => setProfile((p) => ({ ...p, schoolName: e.target.value }))}
                  className="w-full"
                  placeholder="Your school or college"
                />
              </div>

              <div className="field md:col-span-2">
                <label htmlFor="goal">Learning Goal (Optional)</label>
                <InputText
                  id="goal"
                  value={profile.learningGoal}
                  onChange={(e) => setProfile((p) => ({ ...p, learningGoal: e.target.value }))}
                  className="w-full"
                  placeholder="e.g. Crack JEE Main 2027 with 99 percentile"
                />
              </div>
            </div>

            <div className="flex justify-content-end mt-4">
              <Button
                label="Save Profile"
                icon="pi pi-check"
                onClick={handleProfileSave}
                loading={savingProfile}
              />
            </div>
          </Card>
        </TabPanel>

        {/* ==================== SECURITY ==================== */}
        <TabPanel header="Security" leftIcon="pi pi-lock mr-2">
          <Card className="shadow-1">
            <h3 className="mt-0 mb-1">Change Password</h3>
            <p className="text-color-secondary mt-0 mb-4">
              Use a strong password you do not reuse elsewhere.
            </p>

            <div className="flex flex-column gap-3">
              <div className="field">
                <label htmlFor="currentPassword">Current Password</label>
                <Password
                  id="currentPassword"
                  value={passwordForm.currentPassword}
                  onChange={(e) =>
                    setPasswordForm((p) => ({ ...p, currentPassword: e.target.value }))
                  }
                  feedback={false}
                  toggleMask
                  className="w-full"
                  inputClassName="w-full"
                />
              </div>
              <div className="field">
                <label htmlFor="newPassword">New Password</label>
                <Password
                  id="newPassword"
                  value={passwordForm.newPassword}
                  onChange={(e) =>
                    setPasswordForm((p) => ({ ...p, newPassword: e.target.value }))
                  }
                  toggleMask
                  className="w-full"
                  inputClassName="w-full"
                />
              </div>
              <div className="field">
                <label htmlFor="confirmPassword">Confirm New Password</label>
                <Password
                  id="confirmPassword"
                  value={passwordForm.confirmPassword}
                  onChange={(e) =>
                    setPasswordForm((p) => ({ ...p, confirmPassword: e.target.value }))
                  }
                  feedback={false}
                  toggleMask
                  className="w-full"
                  inputClassName="w-full"
                />
              </div>
            </div>

            <div className="flex justify-content-end mt-4">
              <Button
                label="Change Password"
                icon="pi pi-lock"
                onClick={handlePasswordChange}
                loading={authLoading}
              />
            </div>
          </Card>
        </TabPanel>

        {/* ==================== LEARNING PREFERENCES ==================== */}
        <TabPanel header="Learning Preferences" leftIcon="pi pi-book mr-2">
          <Card className="shadow-1">
            <p className="text-color-secondary mb-4">
              Tell us what you are preparing for. We will personalise quizzes and recommendations for you.
            </p>

            <div className="field mb-4">
              <label className="block mb-2 font-medium">Class / Level</label>
              <Dropdown
                value={profile.classStandard}
                options={classOptions}
                onChange={(e) => setProfile((p) => ({ ...p, classStandard: e.value }))}
                placeholder="Select your class"
                className="w-full"
              />
            </div>

            <div className="field mb-4">
              <label className="block mb-2 font-medium">Board / Curriculum</label>
              <MultiSelect
                value={profile.boards}
                options={boardOptions}
                onChange={(e) => setProfile((p) => ({ ...p, boards: e.value }))}
                placeholder="Select one or more boards"
                className="w-full"
                display="chip"
              />
            </div>

            <div className="field mb-4">
              <label className="block mb-2 font-medium">Target Exams</label>
              <MultiSelect
                value={profile.exams}
                options={examOptions}
                onChange={(e) => setProfile((p) => ({ ...p, exams: e.value }))}
                placeholder="Select exams you are preparing for"
                className="w-full"
                display="chip"
              />
            </div>

            <div className="flex justify-content-end mt-4">
              <Button
                label="Save Preferences"
                icon="pi pi-check"
                onClick={handlePreferencesSave}
                loading={savingPrefs}
              />
            </div>
          </Card>
        </TabPanel>

        {/* ==================== HELP & FAQ ==================== */}
        <TabPanel header="Help & FAQ" leftIcon="pi pi-question-circle mr-2">
          <Card className="shadow-1 mb-4">
            <h3 className="mt-0 mb-3">Frequently Asked Questions</h3>
            <Accordion multiple>
              {faqs.map((faq, index) => (
                <AccordionTab key={index} header={faq.question}>
                  <p className="m-0 line-height-3">{faq.answer}</p>
                </AccordionTab>
              ))}
            </Accordion>
          </Card>

          <Card className="shadow-1">
            <h3 className="mt-0 mb-3">Still need help?</h3>
            <p className="text-color-secondary mb-3">
              Our support team is happy to help you with any questions.
            </p>

            <div className="flex flex-wrap gap-3">
              <Button
                label="Email Support"
                icon="pi pi-envelope"
                outlined
                onClick={() => (window.location.href = 'mailto:support@edumcq.com')}
              />
              <Button label="Contact Form" icon="pi pi-send" onClick={handleContactSupport} />
            </div>

            <Message
              severity="info"
              className="w-full mt-4"
              text="Average response time: under 24 hours on business days."
            />
          </Card>
        </TabPanel>
      </TabView>
    </div>
  );
};

export default ProfileSettingsPage;