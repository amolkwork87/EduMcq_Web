// Generic skeleton template
import React from 'react';
import { Card } from 'primereact/card';

const QuestionPreview: React.FC = () => {
  return (
    <div className="p-4">
      <h1 className="text-3xl font-bold mb-4">QuestionPreview Title</h1>
      <Card>
        <p className="text-color-secondary">
          Mock content – will be connected to API later.
        </p>
      </Card>
    </div>
  );
};

export default QuestionPreview;