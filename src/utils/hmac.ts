import { createHmac } from 'node:crypto';

export function generateHmacHash(
    pathname: string,
    secret: string,
    date: Date = new Date()
): string {

    // Require the API pathname without query parameters.
    if (
        !pathname.startsWith('/') ||
        pathname.startsWith('//') ||
        pathname.includes('?') ||
        pathname.includes('#')
    ) {
        throw new Error('HMAC requires a valid API pathname');
    }

    if (!secret.trim()) {
        throw new Error('HMAC secret is required');
    }

    // Convert the current time to UTC minute precision.
    const utc = date.toISOString().substring(0, 16);

    // Generate the first HMAC and encode it as Base64.
    const hash1Base64 = createHmac('sha256', secret)
        .update(`${pathname}_${utc}`, 'utf8')
        .digest('base64');

    // Use hash1Base64 as the key for the second HMAC.
    const hash2Base64 = createHmac('sha256', hash1Base64)
        .update(pathname, 'utf8')
        .digest('base64');

    return hash2Base64;
}