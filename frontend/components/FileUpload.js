export default function FileUpload({ onFileChange, onUpload }) {
    return (
      <div className="file-upload">
        <input type="file" accept=".pdf" onChange={(e) => onFileChange(e.target.files[0])} />
        <button onClick={onUpload}>Upload</button>
      </div>
    );
  }