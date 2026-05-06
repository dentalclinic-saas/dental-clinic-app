export function uploadFile(file) {
  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      const base64 = e.target.result
      localStorage.setItem(`file_${file.name}_${Date.now()}`, base64)
      resolve(base64)
    }
    reader.readAsDataURL(file)
  })
}

export function getUploadedFiles() {
  const files = {}
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)
    if (key && key.startsWith('file_')) {
      files[key] = localStorage.getItem(key)
    }
  }
  return files
}

export function deleteUploadedFile(key) {
  localStorage.removeItem(key)
}
