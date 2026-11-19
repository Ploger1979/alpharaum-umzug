import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import {
    isPreviewModeServer,
    isPreviewModeUI,
    shouldMockExternalServices,
    getRuntimeSiteUrl,
} from './preview-mode';

describe('preview-mode helpers', () => {
    const originalEnv = { ...process.env };

    beforeEach(() => {
        delete process.env.PREVIEW_MODE;
        delete process.env.NEXT_PUBLIC_PREVIEW_MODE;
        delete process.env.MOCK_EXTERNAL_SERVICES;
        delete process.env.SITE_URL;
        delete process.env.NEXT_PUBLIC_SITE_URL;
        delete process.env.DEPLOY_PRIME_URL;
        delete process.env.URL;
    });

    afterEach(() => {
        process.env = { ...originalEnv };
    });

    it('defaults to false when env vars are unset', () => {
        expect(isPreviewModeServer()).toBe(false);
        expect(isPreviewModeUI()).toBe(false);
        expect(shouldMockExternalServices()).toBe(false);
    });

    it('does NOT trigger server guard from NEXT_PUBLIC_PREVIEW_MODE alone', () => {
        process.env.NEXT_PUBLIC_PREVIEW_MODE = 'true';
        expect(isPreviewModeUI()).toBe(true);
        expect(isPreviewModeServer()).toBe(false);
        expect(shouldMockExternalServices()).toBe(false);
    });

    it('enables server guard and external service mocking when PREVIEW_MODE=true', () => {
        process.env.PREVIEW_MODE = 'true';
        expect(isPreviewModeServer()).toBe(true);
        expect(shouldMockExternalServices()).toBe(true);
    });

    it('resolves runtime site URL with proper priority and strips trailing slash', () => {
        process.env.DEPLOY_PRIME_URL = 'https://preview-123.netlify.app/';
        expect(getRuntimeSiteUrl()).toBe('https://preview-123.netlify.app');

        process.env.SITE_URL = 'https://alpharaum-preview.netlify.app/';
        expect(getRuntimeSiteUrl()).toBe('https://alpharaum-preview.netlify.app');
    });
});
