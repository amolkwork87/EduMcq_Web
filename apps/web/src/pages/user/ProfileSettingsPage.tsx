// pages/user/ProfileSettingsPage.tsx
import React, { useState, useRef } from 'react';
import { TabView, TabPanel } from 'primereact/tabview';
import { Card } from 'primereact/card';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { Avatar } from 'primereact/avatar';
import { Dropdown } from 'primereact/dropdown';
import { MultiSelect } from 'primereact/multiselect';
import { Accordion, AccordionTab } from 'primereact/accordion';
import { Message } from 'primereact/message';
import { Toast } from 'primereact/toast';
import { useAuth } from '../../context/AuthContext';

const ProfileSettingsPage: React.FC = () => {
  const { user } = useAuth();
  const toast = useRef<Toast>(null);

  // ---------- Profile state ----------
  const [profile, setProfile] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    schoolName: user?.schoolName || '',
    learningGoal: '',
  });

  // ---------- Curriculum state ----------
  const [selectedBoards, setSelectedBoards] = useState<string[]>([]);
  const [selectedExams, setSelectedExams] = useState<string[]>([]);
  const [classStandard, setClassStandard] = useState<string | null>(null);
  const [preferredLanguage, setPreferredLanguage] = useState('en');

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
    { label: 'Class 9', value: '9' },
    { label: 'Class 10', value: '10' },
    { label: 'Class 11', value: '11' },
    { label: 'Class 12', value: '12' },
    { label: 'Dropper / Repeater', value: 'dropper' },
  ];

  const languageOptions = [
    { label: 'English', value: 'en' },
    { label: 'Hindi', value: 'hi' },
  ];

  // ---------- FAQ data ----------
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

  // ---------- Handlers ----------
  const handleProfileSave = () => {
    // TODO: call API PUT /users/me
    toast.current?.show({
      severity: 'success',
      summary: 'Profile Updated',
      detail: 'Your profile has been saved successfully',
      life: 3000,
    });
  };

  const handlePreferencesSave = () => {
    // TODO: call API PUT /users/preferences
    toast.current?.show({
      severity: 'success',
      summary: 'Preferences Saved',
      detail: 'Your learning preferences have been updated',
      life: 3000,
    });
  };

  const handleContactSupport = () => {
    toast.current?.show({
      severity: 'info',
      summary: 'Support',
      detail: 'Support form will be available soon. Meanwhile email support@edumcq.com',
      life: 4000,
    });
  };

  return (
    <div className="p-4 max-w-4xl mx-auto">
      {/* <Toast ref={toast} /> */}

<p className="text-color-secondary mt-1">
          Manage your account, learning preferences and get help
        </p>
      

      <TabView>
        {/* ==================== TAB 1: PROFILE ==================== */}
        <TabPanel header="Profile" leftIcon="pi pi-user mr-2">
          <Card className="shadow-1">
            {/* Avatar section */}
            <div className="flex align-items-center gap-4 mb-4">
              <Avatar
                label={`${profile.firstName?.[0] || 'U'}${profile.lastName?.[0] || ''}`}
                size="xlarge"
                shape="circle"
                className="bg-primary text-white"
              />
              <div>
                <h3 className="m-0 mb-1">
                  {profile.firstName} {profile.lastName}
                </h3>
                <p className="text-color-secondary m-0 text-sm">{profile.email}</p>
                <Button
                  label="Change Avatar"
                  icon="pi pi-camera"
                  className="p-button-text p-button-sm mt-2"
                  disabled
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="field">
                <label htmlFor="firstName">First Name</label>
                <InputText
                  id="firstName"
                  value={profile.firstName}
                  onChange={(e) =>
                    setProfile((p) => ({ ...p, firstName: e.target.value }))
                  }
                  className="w-full"
                />
              </div>

              <div className="field">
                <label htmlFor="lastName">Last Name</label>
                <InputText
                  id="lastName"
                  value={profile.lastName}
                  onChange={(e) =>
                    setProfile((p) => ({ ...p, lastName: e.target.value }))
                  }
                  className="w-full"
                />
              </div>

              <div className="field">
                <label htmlFor="email">Email</label>
                <InputText
                  id="email"
                  value={profile.email}
                  disabled
                  className="w-full"
                />
                <small className="text-color-secondary">Email cannot be changed</small>
              </div>

              <div className="field">
                <label htmlFor="phone">Phone</label>
                <InputText
                  id="phone"
                  value={profile.phone}
                  onChange={(e) =>
                    setProfile((p) => ({ ...p, phone: e.target.value }))
                  }
                  className="w-full"
                  placeholder="+91 98765 43210"
                />
              </div>

              <div className="field md:col-span-2">
                <label htmlFor="school">School / College Name</label>
                <InputText
                  id="school"
                  value={profile.schoolName}
                  onChange={(e) =>
                    setProfile((p) => ({ ...p, schoolName: e.target.value }))
                  }
                  className="w-full"
                  placeholder="Your school or college"
                />
              </div>

              <div className="field md:col-span-2">
                <label htmlFor="goal">Learning Goal (Optional)</label>
                <InputText
                  id="goal"
                  value={profile.learningGoal}
                  onChange={(e) =>
                    setProfile((p) => ({ ...p, learningGoal: e.target.value }))
                  }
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
              />
            </div>
          </Card>
        </TabPanel>

        {/* ==================== TAB 2: CURRICULUM / PREFERENCES ==================== */}
        <TabPanel header="Learning Preferences" leftIcon="pi pi-book mr-2">
          <Card className="shadow-1">
            <p className="text-color-secondary mb-4">
              Tell us what you are preparing for. We will personalise quizzes and recommendations for you.
            </p>

            <div className="field mb-4">
              <label className="block mb-2 font-medium">Class / Level</label>
              <Dropdown
                value={classStandard}
                options={classOptions}
                onChange={(e) => setClassStandard(e.value)}
                placeholder="Select your class"
                className="w-full"
              />
            </div>

            <div className="field mb-4">
              <label className="block mb-2 font-medium">Board / Curriculum</label>
              <MultiSelect
                value={selectedBoards}
                options={boardOptions}
                onChange={(e) => setSelectedBoards(e.value)}
                placeholder="Select one or more boards"
                className="w-full"
                display="chip"
              />
            </div>

            <div className="field mb-4">
              <label className="block mb-2 font-medium">Target Exams</label>
              <MultiSelect
                value={selectedExams}
                options={examOptions}
                onChange={(e) => setSelectedExams(e.value)}
                placeholder="Select exams you are preparing for"
                className="w-full"
                display="chip"
              />
            </div>

            <div className="field mb-4">
              <label className="block mb-2 font-medium">Preferred Language</label>
              <Dropdown
                value={preferredLanguage}
                options={languageOptions}
                onChange={(e) => setPreferredLanguage(e.value)}
                className="w-full md:w-20rem"
              />
            </div>

            <div className="flex justify-content-end mt-4">
              <Button
                label="Save Preferences"
                icon="pi pi-check"
                onClick={handlePreferencesSave}
              />
            </div>
          </Card>
        </TabPanel>

        {/* ==================== TAB 3: HELP & FAQ ==================== */}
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
                onClick={() =>
                  (window.location.href = 'mailto:support@edumcq.com')
                }
              />
              <Button
                label="Contact Form"
                icon="pi pi-send"
                onClick={handleContactSupport}
              />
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