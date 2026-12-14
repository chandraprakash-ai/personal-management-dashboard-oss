/**
 * Allowed file formats for ManageMe uploads
 */
const ALLOWED_EXTENSIONS = ['pdf', 'doc', 'docx', 'png', 'jpg', 'jpeg', 'webp', 'txt', 'tex', 'zip'];
const MAX_FILE_SIZE_BYTES = 1 * 1024 * 1024; // 1 MB Limit

/**
 * Client-side file uploader helper for Cloudinary (Signed)
 * Used for uploading Resumes, Vault PDFs, and QuickDrop files directly from the browser.
 */
export async function uploadToCloudinary(
  file: File, 
  folder: string = 'manageme'
): Promise<{ url: string; public_id: string; cloudinary_filename: string; format: string; size: number }> {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;

  if (!cloudName || cloudName.includes('your-cloud-name')) {
    throw new Error('Cloudinary environment variables are missing. Please set NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME in .env.local');
  }

  // 1. Validate File Size
  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error(`File size exceeds maximum limit of 1MB. Your file is ${(file.size / (1024 * 1024)).toFixed(2)}MB.`);
  }

  // 2. Validate File Extension
  const fileExt = file.name.split('.').pop()?.toLowerCase() || '';
  if (!ALLOWED_EXTENSIONS.includes(fileExt)) {
    throw new Error(`Invalid file type (.${fileExt}). Allowed formats: ${ALLOWED_EXTENSIONS.join(', ')}`);
  }

  // 1. Get Signature from API Route
  const signResponse = await fetch('/api/cloudinary/sign', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      paramsToSign: { folder, type: 'authenticated' }
    })
  });

  if (!signResponse.ok) {
    const errorData = await signResponse.json();
    throw new Error(errorData.error || 'Failed to generate Cloudinary signature');
  }

  const { signature, timestamp, apiKey } = await signResponse.json();

  if (!apiKey || !signature || !timestamp) {
    throw new Error('Failed to retrieve signed upload credentials from server.');
  }

  // 2. Upload to Cloudinary with Signature
  const formData = new FormData();
  formData.append('file', file);
  formData.append('api_key', apiKey);
  formData.append('timestamp', timestamp);
  formData.append('signature', signature);
  formData.append('folder', folder);
  formData.append('type', 'authenticated');

  const endpoint = fileExt === 'pdf' ? 'raw' : 'auto';
  const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/${endpoint}/upload`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error?.message || 'Failed to upload file to Cloudinary');
  }

  const data = await response.json();
  console.log('☁️ Cloudinary Upload Response:', data);

  const rawPublicId = data.public_id || '';
  const cloudinaryFilename = rawPublicId.split('/').pop() || rawPublicId;

  return {
    url: data.secure_url,
    public_id: rawPublicId,
    cloudinary_filename: cloudinaryFilename,
    format: data.format,
    size: data.bytes,
  };
}

/**
 * Client-side file deletion helper that calls our secure server API route
 * to destroy/delete a file from Cloudinary storage by public_id
 */
export async function deleteCloudinaryFile(publicId: string): Promise<boolean> {
  if (!publicId) return false;
  try {
    const res = await fetch('/api/cloudinary/delete', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ publicId }),
    });

    if (!res.ok) {
      const err = await res.json();
      console.error('Failed to delete file from Cloudinary:', err);
      return false;
    }
    return true;
  } catch (error) {
    console.error('Error calling delete API:', error);
    return false;
  }
}

/**
 * Downloads a file cleanly with its human-readable original filename
 */
export async function downloadFile(url: string, filename: string) {
  if (!url) return;
  try {
    let res = await fetch(url);

    // If initial fetch failed on /image/upload/, try fallback to /raw/upload/ (for raw PDFs)
    if (!res.ok && url.includes('/image/upload/')) {
      const altUrl = url.replace('/image/upload/', '/raw/upload/');
      res = await fetch(altUrl);
    } else if (!res.ok && url.includes('/raw/upload/')) {
      const altUrl = url.replace('/raw/upload/', '/image/upload/');
      res = await fetch(altUrl);
    }

    if (!res.ok) throw new Error('Download failed');
    const blob = await res.blob();
    const blobUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = filename || 'download.pdf';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(blobUrl);
  } catch (err) {
    // Fallback if CORS or direct fetch fails
    const fallbackUrl = url.includes('/image/upload/') ? url.replace('/image/upload/', '/raw/upload/') : url;
    window.open(fallbackUrl, '_blank');
  }
}

/**
 * Retrieves a temporary signed delivery URL for an authenticated Cloudinary file
 */
export async function getSignedUrl(publicId: string, resourceType: string = 'raw'): Promise<string> {
  if (!publicId) return '';
  const res = await fetch(`/api/cloudinary/url?public_id=${encodeURIComponent(publicId)}&resource_type=${resourceType}`);
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    let errData: any = {};
    try {
      errData = JSON.parse(text);
    } catch {
      errData = { error: text || 'Server returned non-JSON error response' };
    }
    console.error('❌ Server error signing URL:', errData);
    throw new Error(errData.error || 'Failed to retrieve signed URL');
  }
  const data = await res.json();
  return data.url;
}
