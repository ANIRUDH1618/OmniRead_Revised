export default function FileDropzone({ label, accept, id, file, preview, onChange, icon, description }) {
  return (
    <div>
      <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">{label}</label>
      <div className={`relative group rounded-xl border-2 border-dashed transition-all h-64 flex flex-col items-center justify-center overflow-hidden cursor-pointer ${file ? 'border-green-500 bg-green-500/5' : 'border-cream-200 dark:border-ink-700 bg-cream-50 dark:bg-ink-900 hover:border-vermilion hover:bg-vermilion/5'}`}>

        {preview ? (
          <img src={preview} alt="Preview" className="w-full h-full object-cover group-hover:opacity-50 transition-opacity" />
        ) : (
          <div className="text-center p-6">
            <i className={`${file ? 'ri-file-check-fill text-green-500' : `${icon} text-gray-400 group-hover:text-vermilion`} text-4xl mb-2 block transition-colors`}></i>
            <p className="text-sm font-bold text-gray-500 dark:text-gray-400">
              {file ? file.name : 'Click to browse files'}
            </p>
            <p className="text-xs text-gray-400 mt-1">{description}</p>
          </div>
        )}

        <input type="file" name={id} accept={accept} onChange={onChange} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
      </div>
    </div>
  );
}