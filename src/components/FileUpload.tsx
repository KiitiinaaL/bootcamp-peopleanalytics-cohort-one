import { useRef } from 'react'

interface FileUploadProps {
  onFileSelected: (file: File) => void
  fileName: string | null
}

export function FileUpload({ onFileSelected, fileName }: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  return (
    <div className="upload-card">
      <input
        ref={inputRef}
        type="file"
        accept=".csv"
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) onFileSelected(file)
        }}
        style={{ display: 'none' }}
      />
      <button className="btn-primary" onClick={() => inputRef.current?.click()}>
        Upload Employee CSV
      </button>
      {fileName && <span className="upload-filename">Loaded: {fileName}</span>}
    </div>
  )
}
