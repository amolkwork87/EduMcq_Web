// pages/admin/ImageUpload.tsx
import React, { useState, useRef } from 'react';
import { FileUpload } from 'primereact/fileupload';
import { Checkbox } from 'primereact/checkbox';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { Message } from 'primereact/message';
import { InputText } from 'primereact/inputtext';
import { Toast } from 'primereact/toast';

const ImageUpload: React.FC = () => {
  const [isQuestionImage, setIsQuestionImage] = useState(true);
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const toast = useRef<Toast>(null);

  // Mock upload – replace with real API call later
  const handleUpload = async (event: any) => {
    const file = event.files[0];
    if (!file) return;

    setLoading(true);

    // Simulate API call
    setTimeout(() => {
      const mockUrl = `https://cdn.edumcq.com/images/${isQuestionImage ? 'q' : 'a'}/${Date.now()}_${file.name}`;
      setUploadedUrl(mockUrl);
      setLoading(false);
      toast.current?.show({
        severity: 'success',
        summary: 'Uploaded',
        detail: 'Image uploaded successfully',
        life: 3000,
      });
    }, 1200);
  };

  const copyToClipboard = () => {
    if (uploadedUrl) {
      navigator.clipboard.writeText(uploadedUrl);
      toast.current?.show({ severity: 'info', summary: 'Copied', detail: 'URL copied to clipboard' });
    }
  };

  return (
    <div className="p-4 max-w-3xl mx-auto">
      <Toast ref={toast} />
      <h1 className="text-3xl font-bold mb-2">Upload Exam Image</h1>
      <p className="text-color-secondary mb-4">
        Upload an image that will be used in a question or as an answer option.
        The returned URL can be pasted into the Excel bulk-upload sheet under <code>image_question_url</code>.
      </p>

      <Card className="shadow-2">
        <div className="flex align-items-center gap-3 mb-4">
          <Checkbox
            inputId="isQuestion"
            checked={isQuestionImage}
            onChange={(e) => setIsQuestionImage(e.checked ?? true)}
          />
          <label htmlFor="isQuestion" className="cursor-pointer">
            This is a <strong>Question</strong> image (uncheck for Answer option image)
          </label>
        </div>

        <FileUpload
          mode="basic"
          name="image"
          accept="image/*"
          maxFileSize={5_000_000}
          customUpload
          uploadHandler={handleUpload}
          chooseLabel={loading ? 'Uploading...' : 'Choose Image'}
          disabled={loading}
          auto
        />

        {uploadedUrl && (
          <div className="mt-4 p-3 border-round surface-100">
            <Message severity="success" text="Upload successful!" className="w-full mb-3" />
            <label className="block text-sm font-medium mb-1">Unique Image URL</label>
            <div className="p-inputgroup">
              <InputText value={uploadedUrl} readOnly className="w-full" />
              <Button icon="pi pi-copy" onClick={copyToClipboard} tooltip="Copy URL" />
            </div>
            <small className="text-color-secondary mt-2 block">
              Use this URL in your Excel under the column <code>image_question_url</code> or <code>image_option_url</code>.
            </small>
          </div>
        )}
      </Card>
    </div>
  );
};

export default ImageUpload;