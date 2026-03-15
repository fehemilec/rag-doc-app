export default function FileUpload({ onFileChange, onUpload }) {
  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files.length) onFileChange(e.dataTransfer.files[0]);
  };

  return (
    <div 
      className="file-upload-glass"
      onDrop={handleDrop}
      onDragOver={(e) => e.preventDefault()}
    >
      <input type="file" accept=".pdf" onChange={(e) => onFileChange(e.target.files[0])} />
      <button onClick={onUpload}>Upload</button>
      <p className="drag-text">or drag & drop your PDF here</p>
    </div>
  );
}