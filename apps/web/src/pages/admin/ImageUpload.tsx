// pages/admin/ImageUpload.tsx
import React, { useState, useRef } from 'react';
import { FileUpload, type FileUploadHandlerEvent } from 'primereact/fileupload';
import { Checkbox } from 'primereact/checkbox';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { Message } from 'primereact/message';
import { InputText } from 'primereact/inputtext';
import { Toast } from 'primereact/toast';
import { ProgressBar } from 'primereact/progressbar';

interface UploadedImage {
  fileName: string;
  url: string;
  isQuestionImage: boolean;
}

const ImageUpload: React.FC = () => {
  const [isQuestionImage, setIsQuestionImage] = useState(true);
  const [uploadedImages, setUploadedImages] = useState<UploadedImage[]>([]);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const toast = useRef<Toast>(null);
  const fileUploadRef = useRef<FileUpload>(null);

  const handleUpload = async (event: FileUploadHandlerEvent) => {
    const files = event.files;
    if (!files || files.length === 0) return;

    // Client-side size check (extra safety – API also enforces it)
    const oversized = files.filter(f => f.size > 5_000_000);
    if (oversized.length > 0) {
      toast.current?.show({
        severity: 'error',
        summary: 'File too large',
        detail: `${oversized.map(f => f.name).join(', ')} exceed 5 MB`,
        life: 5000,
      });
      return;
    }

    setLoading(true);
    setProgress(0);

    const formData = new FormData();
    files.forEach(file => formData.append('files', file)); // multiple files
    formData.append('isQuestionImage', String(isQuestionImage));

    try {
      const response = await fetch('http://localhost:9000/api/admin/upload/upload-image', {   // ← change to your API base URL if needed
        method: 'POST',
        body: formData,
        // credentials: 'include', // uncomment if you need cookies/auth
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({ message: 'Upload failed' }));
        throw new Error(err.message || `HTTP ${response.status}`);
      }

      const result: { urls: string[]; fileNames: string[] } = await response.json();

      const newImages: UploadedImage[] = result.urls.map((url, i) => ({
        fileName: result.fileNames[i] || files[i].name,
        url,
        isQuestionImage,
      }));

      setUploadedImages(prev => [...prev, ...newImages]);

      toast.current?.show({
        severity: 'success',
        summary: 'Uploaded',
        detail: `${newImages.length} image(s) uploaded successfully`,
        life: 3000,
      });

      // Clear the FileUpload selection
      fileUploadRef.current?.clear();
    } catch (error: any) {
      console.error(error);
      toast.current?.show({
        severity: 'error',
        summary: 'Upload failed',
        detail: error.message || 'Something went wrong',
        life: 5000,
      });
    } finally {
      setLoading(false);
      setProgress(0);
    }
  };

  const copyToClipboard = (url: string) => {
    navigator.clipboard.writeText(url);
    toast.current?.show({
      severity: 'info',
      summary: 'Copied',
      detail: 'URL copied to clipboard',
      life: 2000,
    });
  };

  const removeImage = (index: number) => {
    setUploadedImages(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="p-4 max-w-4xl mx-auto">
      <Toast ref={toast} />
      <h1 className="text-3xl font-bold mb-2">Upload Exam Image(s)</h1>
      <p className="text-color-secondary mb-4">
        Upload one or more images (max 5 MB each). The returned URLs can be pasted into the Excel
        bulk-upload sheet under <code>image_question_url</code> or <code>image_option_url</code>.
      </p>

      <Card className="shadow-2">
        <div className="flex align-items-center gap-3 mb-4">
          <Checkbox
            inputId="isQuestion"
            checked={isQuestionImage}
            onChange={(e) => setIsQuestionImage(e.checked ?? true)}
          />
          <label htmlFor="isQuestion" className="cursor-pointer">
            These are <strong>Question</strong> images (uncheck for Answer option images)
          </label>
        </div>

        <FileUpload
          ref={fileUploadRef}
          mode="advanced"                 // enables multiple + progress UI
          name="files"
          accept="image/*"
          maxFileSize={5_000_000}
          multiple
          customUpload
          uploadHandler={handleUpload}
          chooseLabel="Choose Images"
          uploadLabel={loading ? 'Uploading…' : 'Upload'}
          cancelLabel="Clear"
          disabled={loading}
          emptyTemplate={
            <p className="m-0">Drag & drop images here or click “Choose Images”.</p>
          }
        />

        {loading && (
          <div className="mt-3">
            <ProgressBar mode="indeterminate" style={{ height: '6px' }} />
          </div>
        )}

        {uploadedImages.length > 0 && (
          <div className="mt-5">
            <Message
              severity="success"
              text={`${uploadedImages.length} image(s) ready – copy the URLs below`}
              className="w-full mb-3"
            />

            <div className="flex flex-column gap-3">
              {uploadedImages.map((img, idx) => (
                <div
                  key={idx}
                  className="p-3 border-round surface-100 flex flex-column gap-2"
                >
                  <div className="flex justify-content-between align-items-center">
                    <span className="font-medium">
                      {img.fileName}
                      <span className="ml-2 text-sm text-color-secondary">
                        ({img.isQuestionImage ? 'Question' : 'Answer option'})
                      </span>
                    </span>
                    <Button
                      icon="pi pi-trash"
                      className="p-button-text p-button-danger p-button-sm"
                      onClick={() => removeImage(idx)}
                      tooltip="Remove from list"
                    />
                  </div>

                  <div className="p-inputgroup">
                    <InputText value={img.url} readOnly className="w-full" />
                    <Button
                      icon="pi pi-copy"
                      onClick={() => copyToClipboard(img.url)}
                      tooltip="Copy URL"
                    />
                  </div>
                </div>
              ))}
            </div>

            <small className="text-color-secondary mt-3 block">
              Use these URLs in Excel under <code>image_question_url</code> (question images)
              or <code>image_option_url</code> (answer images).
            </small>
          </div>
        )}
      </Card>
    </div>
  );
};

export default ImageUpload;