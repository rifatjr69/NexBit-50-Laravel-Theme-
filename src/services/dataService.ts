import { supabase, isSupabaseConfigured, DEFAULT_SETTINGS, INITIAL_THEMES, INITIAL_PAYMENTS, INITIAL_PROFILES, INITIAL_HOSTING_ORDERS } from '../lib/supabase';
import { Theme, Payment, Settings, Profile, HostingOrder } from '../types';

// Local storage keys for persistent mock data when Supabase is not yet connected
const STORAGE_KEYS = {
  SETTINGS: 'nexbit_settings',
  THEMES: 'nexbit_themes',
  PAYMENTS: 'nexbit_payments',
  HOSTING_ORDERS: 'nexbit_hosting_orders',
  PROFILES: 'nexbit_profiles',
  AUTH_USER_ID: 'nexbit_current_user_id'
};

function getLocalData<T>(key: string, defaultValue: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : defaultValue;
  } catch (e) {
    console.error('Error reading from localStorage', e);
    return defaultValue;
  }
}

function setLocalData<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.error('Error writing to localStorage', e);
  }
}

// Initialize mock storage if empty
// Initialize mock storage if empty or migrate
export function initMockStorage() {
  if (!localStorage.getItem(STORAGE_KEYS.SETTINGS)) {
    setLocalData(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
  } else {
    // Purge old hardcoded sample Rick Astley video if previously cached
    try {
      const stored = getLocalData<Settings>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
      if (stored && stored.video_url && stored.video_url.includes('dQw4w9WgXcQ')) {
        stored.video_url = '';
        setLocalData(STORAGE_KEYS.SETTINGS, stored);
      }
    } catch {
      // ignore
    }
  }
  if (!localStorage.getItem(STORAGE_KEYS.THEMES)) {
    setLocalData(STORAGE_KEYS.THEMES, INITIAL_THEMES);
  } else {
    // Migrate gallery_urls for initial themes if missing
    try {
      const stored = getLocalData<Theme[]>(STORAGE_KEYS.THEMES, []);
      let changed = false;
      const updated = stored.map((t) => {
        if (!t.gallery_urls || t.gallery_urls.length === 0) {
          const match = INITIAL_THEMES.find((init) => init.id === t.id);
          if (match?.gallery_urls) {
            changed = true;
            return { ...t, gallery_urls: match.gallery_urls };
          }
        }
        return t;
      });
      if (changed) {
        setLocalData(STORAGE_KEYS.THEMES, updated);
      }
    } catch {
      // ignore
    }
  }
  if (!localStorage.getItem(STORAGE_KEYS.PAYMENTS)) {
    setLocalData(STORAGE_KEYS.PAYMENTS, INITIAL_PAYMENTS);
  }
  if (!localStorage.getItem(STORAGE_KEYS.HOSTING_ORDERS)) {
    setLocalData(STORAGE_KEYS.HOSTING_ORDERS, INITIAL_HOSTING_ORDERS);
  }
  if (!localStorage.getItem(STORAGE_KEYS.PROFILES)) {
    setLocalData(STORAGE_KEYS.PROFILES, INITIAL_PROFILES);
  }
}

// -----------------------------------------------------------------------------
// Settings
// -----------------------------------------------------------------------------
export async function fetchSettings(): Promise<Settings> {
  const localStored = getLocalData<Settings>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('settings')
        .select('*')
        .eq('id', 1)
        .single();
      if (!error && data) {
        return {
          ...DEFAULT_SETTINGS,
          ...localStored,
          ...data,
          hosting_bkash_number: (data as any).hosting_bkash_number || localStored.hosting_bkash_number || data.bkash_number || DEFAULT_SETTINGS.bkash_number,
          hosting_nagad_number: (data as any).hosting_nagad_number || localStored.hosting_nagad_number || data.nagad_number || DEFAULT_SETTINGS.nagad_number
        };
      }
    } catch (e) {
      console.warn('Supabase settings query error, falling back to local', e);
    }
  }
  return {
    ...DEFAULT_SETTINGS,
    ...localStored
  };
}

export async function saveSettings(updates: Partial<Settings>): Promise<Settings> {
  const current = await fetchSettings();
  const updated: Settings = { ...current, ...updates, id: 1 };
  setLocalData(STORAGE_KEYS.SETTINGS, updated);

  if (isSupabaseConfigured) {
    try {
      const { data: updateData, error: updateErr } = await supabase
        .from('settings')
        .update(updates)
        .eq('id', 1)
        .select()
        .single();
      if (!updateErr && updateData) {
        const merged = { ...updated, ...updateData };
        setLocalData(STORAGE_KEYS.SETTINGS, merged);
        return merged;
      }

      // Fallback if hosting_bkash_number / hosting_nagad_number columns don't exist yet in Supabase
      if (updateErr && (updateErr.message?.includes('hosting_') || updateErr.code === 'PGRST204')) {
        const { hosting_bkash_number: _hb, hosting_nagad_number: _hn, ...baseUpdates } = updates;
        if (Object.keys(baseUpdates).length > 0) {
          await supabase.from('settings').update(baseUpdates).eq('id', 1);
        }
        return updated;
      }

      const { data, error } = await supabase
        .from('settings')
        .upsert(updated)
        .select()
        .single();
      if (!error && data) {
        const merged = { ...updated, ...data };
        setLocalData(STORAGE_KEYS.SETTINGS, merged);
        return merged;
      }
    } catch (e) {
      console.warn('Supabase settings upsert error, falling back to local', e);
    }
  }

  return updated;
}

// -----------------------------------------------------------------------------
// Themes
// -----------------------------------------------------------------------------
export async function fetchThemes(includeInactive = false): Promise<Theme[]> {
  if (isSupabaseConfigured) {
    try {
      let query = supabase.from('themes').select('*').order('created_at', { ascending: false });
      if (!includeInactive) {
        query = query.eq('is_active', true);
      }
      const { data, error } = await query;
      if (!error && data) {
        return data.map((t: any) => ({
          ...t,
          description: t.description || t.short_description || ''
        }));
      }
    } catch (e) {
      console.warn('Supabase themes query error, falling back to local', e);
    }
  }

  const themes = getLocalData<Theme[]>(STORAGE_KEYS.THEMES, INITIAL_THEMES);
  const mapped = themes.map((t: any) => ({
    ...t,
    description: t.description || t.short_description || ''
  }));
  if (!includeInactive) {
    return mapped.filter((t) => t.is_active);
  }
  return mapped;
}

export async function fetchThemeById(id: string): Promise<Theme | null> {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('themes')
        .select('*')
        .eq('id', id)
        .single();
      if (!error && data) {
        return {
          ...data,
          description: (data as any).description || (data as any).short_description || ''
        };
      }
    } catch (e) {
      console.warn('Supabase theme by id error, falling back to local', e);
    }
  }

  const themes = getLocalData<Theme[]>(STORAGE_KEYS.THEMES, INITIAL_THEMES);
  const found = themes.find((t) => t.id === id);
  if (!found) return null;
  return {
    ...found,
    description: (found as any).description || (found as any).short_description || ''
  };
}

export async function createTheme(themeData: Omit<Theme, 'id' | 'created_at'>): Promise<Theme> {
  const newTheme: Theme = {
    ...themeData,
    description: themeData.description || themeData.short_description || '',
    id: 'theme-' + Date.now(),
    created_at: new Date().toISOString()
  };

  if (isSupabaseConfigured) {
    try {
      let { data, error } = await supabase
        .from('themes')
        .insert([newTheme])
        .select()
        .single();

      // Fallback if column description vs short_description
      if (error && error.message?.includes('description')) {
        const fallbackTheme: any = { ...newTheme };
        delete fallbackTheme.description;
        fallbackTheme.short_description = newTheme.description;
        const res = await supabase
          .from('themes')
          .insert([fallbackTheme])
          .select()
          .single();
        data = res.data;
        error = res.error;
      }

      if (!error && data) {
        return {
          ...data,
          description: (data as any).description || (data as any).short_description || ''
        };
      }
    } catch (e) {
      console.warn('Supabase create theme error, falling back to local', e);
    }
  }

  const themes = getLocalData<Theme[]>(STORAGE_KEYS.THEMES, INITIAL_THEMES);
  const updated = [newTheme, ...themes];
  setLocalData(STORAGE_KEYS.THEMES, updated);
  return newTheme;
}

export async function updateTheme(id: string, updates: Partial<Theme>): Promise<Theme | null> {
  if (isSupabaseConfigured) {
    try {
      let { data, error } = await supabase
        .from('themes')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      // If user's Supabase table has column "short_description" instead of "description"
      if (error && error.message?.includes('description') && updates.description !== undefined) {
        const fallbackUpdates: any = { ...updates };
        delete fallbackUpdates.description;
        fallbackUpdates.short_description = updates.description;
        const res = await supabase
          .from('themes')
          .update(fallbackUpdates)
          .eq('id', id)
          .select()
          .single();
        data = res.data;
        error = res.error;
      }

      if (!error && data) {
        return {
          ...data,
          description: (data as any).description || (data as any).short_description || ''
        };
      }
    } catch (e) {
      console.warn('Supabase update theme error, falling back to local', e);
    }
  }

  const themes = getLocalData<Theme[]>(STORAGE_KEYS.THEMES, INITIAL_THEMES);
  const index = themes.findIndex((t) => t.id === id);
  if (index === -1) return null;

  const updatedTheme = {
    ...themes[index],
    ...updates,
    description: updates.description ?? (themes[index] as any).description ?? (themes[index] as any).short_description ?? ''
  };
  themes[index] = updatedTheme;
  setLocalData(STORAGE_KEYS.THEMES, themes);
  return updatedTheme;
}

export async function deleteTheme(id: string): Promise<boolean> {
  // First fetch theme to clean up storage assets if possible
  const themeToDelete = await fetchThemeById(id);

  if (isSupabaseConfigured) {
    try {
      // Remove DB row
      const { error } = await supabase.from('themes').delete().eq('id', id);

      // Attempt to clean up storage files
      if (themeToDelete) {
        if (themeToDelete.thumbnail_url) {
          const imagePath = extractStoragePathFromUrl(themeToDelete.thumbnail_url, 'theme-images');
          if (imagePath) {
            await supabase.storage.from('theme-images').remove([imagePath]);
          }
        }
        if (themeToDelete.gallery_urls && themeToDelete.gallery_urls.length > 0) {
          const galleryPaths = themeToDelete.gallery_urls
            .map((url) => extractStoragePathFromUrl(url, 'theme-images'))
            .filter(Boolean) as string[];
          if (galleryPaths.length > 0) {
            await supabase.storage.from('theme-images').remove(galleryPaths);
          }
        }
        if (themeToDelete.zip_path) {
          await supabase.storage.from('theme-zips').remove([themeToDelete.zip_path]);
        }
      }

      if (!error) return true;
    } catch (e) {
      console.warn('Supabase delete theme error, falling back to local', e);
    }
  }

  const themes = getLocalData<Theme[]>(STORAGE_KEYS.THEMES, INITIAL_THEMES);
  const filtered = themes.filter((t) => t.id !== id);
  setLocalData(STORAGE_KEYS.THEMES, filtered);
  return true;
}

// -----------------------------------------------------------------------------
// Storage Helpers
// -----------------------------------------------------------------------------

function extractStoragePathFromUrl(url: string, bucket: string): string | null {
  try {
    const marker = `/${bucket}/`;
    const idx = url.indexOf(marker);
    if (idx !== -1) {
      return decodeURIComponent(url.substring(idx + marker.length).split('?')[0]);
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Upload Gallery Image to public 'theme-images' bucket
 * Path: gallery/{theme_id}/{timestamp}-{filename}
 */
export async function uploadThemeGalleryFile(
  file: File,
  themeId: string = 'new'
): Promise<{ success: boolean; url?: string; error?: string }> {
  const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!validTypes.includes(file.type)) {
    return { success: false, error: 'শুধুমাত্র JPG, PNG অথবা WEBP ফরম্যাটের ছবি আপলোড করা যাবে।' };
  }
  if (file.size > 5 * 1024 * 1024) {
    return { success: false, error: 'ছবির সাইজ সর্বোচ্চ ৫ MB হতে পারবে।' };
  }

  const fileExt = file.name.split('.').pop() || 'jpg';
  const cleanPath = `gallery/${themeId}/${Date.now()}_${Math.random().toString(36).substring(2, 7)}.${fileExt}`;

  if (isSupabaseConfigured) {
    try {
      const { error } = await supabase.storage
        .from('theme-images')
        .upload(cleanPath, file, {
          cacheControl: '3600',
          upsert: true
        });

      if (error) {
        return { success: false, error: `গ্যালারি ছবি আপলোড ব্যর্থ: ${error.message}` };
      }

      const { data } = supabase.storage.from('theme-images').getPublicUrl(cleanPath);
      return { success: true, url: data.publicUrl };
    } catch (e: any) {
      return { success: false, error: e.message || 'গ্যালারি ছবি আপলোডে সমস্যা হয়েছে।' };
    }
  }

  // Fallback for local preview: Convert to base64 Data URL
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      resolve({ success: true, url: reader.result as string });
    };
    reader.onerror = () => {
      resolve({ success: false, error: 'ছবি রিড করতে সমস্যা হয়েছে।' });
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Upload Theme Thumbnail to public 'theme-images' bucket
 */
export async function uploadThemeThumbnailFile(file: File): Promise<{ success: boolean; url?: string; error?: string }> {
  // Validation
  const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!validTypes.includes(file.type)) {
    return { success: false, error: 'শুধুমাত্র JPG, PNG অথবা WEBP ফরম্যাটের ছবি আপলোড করা যাবে।' };
  }
  if (file.size > 5 * 1024 * 1024) {
    return { success: false, error: 'ছবির সাইজ সর্বোচ্চ ৫ MB হতে পারবে।' };
  }

  const fileExt = file.name.split('.').pop() || 'jpg';
  const cleanFileName = `theme_${Date.now()}_${Math.random().toString(36).substring(2, 7)}.${fileExt}`;

  if (isSupabaseConfigured) {
    try {
      const { error } = await supabase.storage
        .from('theme-images')
        .upload(cleanFileName, file, {
          cacheControl: '3600',
          upsert: true
        });

      if (error) {
        return { success: false, error: `ছবি আপলোড ব্যর্থ: ${error.message}` };
      }

      const { data } = supabase.storage.from('theme-images').getPublicUrl(cleanFileName);
      return { success: true, url: data.publicUrl };
    } catch (e: any) {
      return { success: false, error: e.message || 'ছবি আপলোডে সমস্যা হয়েছে।' };
    }
  }

  // Fallback for local preview: Convert to base64 Data URL so it previews and saves permanently
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      resolve({ success: true, url: reader.result as string });
    };
    reader.onerror = () => {
      resolve({ success: false, error: 'ছবি রিড করতে সমস্যা হয়েছে।' });
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Upload Theme ZIP to private 'theme-zips' bucket.
 * Returns only the internal path (e.g. 'themes/theme_1700000_abc.zip'), NEVER a public URL.
 */
export async function uploadThemeZipFile(
  file: File,
  onProgress?: (percent: number) => void
): Promise<{ success: boolean; path?: string; error?: string }> {
  if (!file.name.toLowerCase().endsWith('.zip')) {
    return { success: false, error: 'শুধুমাত্র .zip ফাইল আপলোড করতে পারবেন।' };
  }

  const cleanFileName = `themes/theme_${Date.now()}_${Math.random().toString(36).substring(2, 7)}.zip`;

  // Simulate progress callback
  if (onProgress) {
    let p = 15;
    onProgress(p);
    const interval = setInterval(() => {
      p += 25;
      if (p >= 90) {
        clearInterval(interval);
        onProgress(90);
      } else {
        onProgress(p);
      }
    }, 150);
  }

  if (isSupabaseConfigured) {
    try {
      const { error } = await supabase.storage
        .from('theme-zips')
        .upload(cleanFileName, file, {
          cacheControl: '3600',
          upsert: true
        });

      if (onProgress) onProgress(100);

      if (error) {
        return { success: false, error: `ZIP ফাইল আপলোড ব্যর্থ: ${error.message}` };
      }

      // Return ONLY the path
      return { success: true, path: cleanFileName };
    } catch (e: any) {
      return { success: false, error: e.message || 'ZIP আপলোডে ত্রুটি ঘটেছে।' };
    }
  }

  // Local mode simulation
  if (onProgress) setTimeout(() => onProgress(100), 600);
  return { success: true, path: cleanFileName };
}

/**
 * Delete a file from storage if updated or cancelled
 */
export async function removeStorageFile(bucket: 'theme-images' | 'theme-zips', pathOrUrl: string): Promise<void> {
  if (!isSupabaseConfigured || !pathOrUrl) return;
  try {
    const path = bucket === 'theme-images'
      ? (extractStoragePathFromUrl(pathOrUrl, bucket) || pathOrUrl)
      : pathOrUrl;

    if (path) {
      await supabase.storage.from(bucket).remove([path]);
    }
  } catch (e) {
    console.warn('Storage cleanup warning:', e);
  }
}

const HOSTING_META_PREFIX = 'HOSTING_META::';

function isHostingMetaNote(note?: string | null): boolean {
  return typeof note === 'string' && note.startsWith(HOSTING_META_PREFIX);
}

function serializeHostingMeta(meta: {
  package_id: string;
  package_name: string;
  storage_gb: number;
  domain_or_note?: string;
  site_url?: string;
  custom_domain?: string;
  netlify_email?: string;
  dns_records?: string;
  ssl_status?: 'active' | 'provisioning' | 'pending';
  deploy_status?: 'live' | 'setting_up' | 'suspended';
  admin_setup_note?: string;
  activated_at?: string;
  expires_at?: string;
  reject_reason?: string;
}): string {
  return HOSTING_META_PREFIX + JSON.stringify(meta);
}

function parseHostingFromPaymentRow(row: any): HostingOrder {
  let meta: any = {};
  try {
    if (isHostingMetaNote(row.admin_note)) {
      meta = JSON.parse(row.admin_note.slice(HOSTING_META_PREFIX.length));
    }
  } catch {
    meta = {};
  }

  return {
    id: row.id,
    user_id: row.user_id,
    package_id: meta.package_id || 'pro-10gb',
    package_name: meta.package_name || 'Netlify হোস্টিং',
    storage_gb: Number(meta.storage_gb) || 10,
    amount: Number(row.amount) || 1499,
    method: row.method,
    sender_number: row.sender_number,
    trx_id: row.trx_id,
    domain_or_note: meta.domain_or_note || '',
    site_url: meta.site_url || '',
    custom_domain: meta.custom_domain || '',
    netlify_email: meta.netlify_email || '',
    dns_records: meta.dns_records || '',
    ssl_status: meta.ssl_status || (row.status === 'approved' ? 'active' : 'pending'),
    deploy_status: meta.deploy_status || (row.status === 'approved' ? 'live' : 'setting_up'),
    admin_setup_note: meta.admin_setup_note || '',
    status: row.status,
    admin_note: meta.reject_reason || '',
    activated_at: meta.activated_at,
    expires_at: meta.expires_at,
    created_at: row.created_at,
    reviewed_at: row.reviewed_at,
    user: row.profiles
      ? {
          full_name: row.profiles.full_name,
          email: row.profiles.email,
          phone: row.profiles.phone
        }
      : row.user
  };
}

// -----------------------------------------------------------------------------
// Payments (Strictly excludes HOSTING_META:: rows)
// -----------------------------------------------------------------------------
export async function fetchAllPayments(): Promise<Payment[]> {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('payments')
        .select('*, profiles(full_name, email, phone)')
        .order('created_at', { ascending: false });

      if (!error && data) {
        return data
          .filter((p) => !isHostingMetaNote(p.admin_note))
          .map((p) => ({
            ...p,
            user: p.profiles
              ? {
                  full_name: p.profiles.full_name,
                  email: p.profiles.email,
                  phone: p.profiles.phone
                }
              : undefined
          }));
      }
    } catch (e) {
      console.warn('Supabase all payments query error, falling back to local', e);
    }
  }

  return getLocalData<Payment[]>(STORAGE_KEYS.PAYMENTS, INITIAL_PAYMENTS);
}

export async function fetchUserPayments(userId: string): Promise<Payment[]> {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('payments')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
      if (!error && data) {
        return data.filter((p) => !isHostingMetaNote(p.admin_note));
      }
    } catch (e) {
      console.warn('Supabase user payments query error, falling back to local', e);
    }
  }

  const all = getLocalData<Payment[]>(STORAGE_KEYS.PAYMENTS, INITIAL_PAYMENTS);
  return all.filter((p) => p.user_id === userId);
}

export async function submitPayment(paymentInput: {
  user_id: string;
  method: 'bkash' | 'nagad';
  sender_number: string;
  trx_id: string;
  amount: number;
  user_info?: { full_name?: string; email?: string; phone?: string };
}): Promise<{ success: boolean; error?: string; payment?: Payment }> {
  const trimmedTrxId = paymentInput.trx_id.trim().toUpperCase();

  // Check duplicate trx_id
  if (isSupabaseConfigured) {
    try {
      const { data: existing } = await supabase
        .from('payments')
        .select('id')
        .eq('trx_id', trimmedTrxId)
        .maybeSingle();

      if (existing) {
        return { success: false, error: 'এই TrxID আগেই জমা দেওয়া হয়েছে।' };
      }

      const { data, error } = await supabase
        .from('payments')
        .insert([
          {
            user_id: paymentInput.user_id,
            method: paymentInput.method,
            sender_number: paymentInput.sender_number.trim(),
            trx_id: trimmedTrxId,
            amount: paymentInput.amount,
            status: 'pending'
          }
        ])
        .select()
        .single();

      if (error) {
        return { success: false, error: error.message };
      }
      return { success: true, payment: data };
    } catch (e: any) {
      console.warn('Supabase payment insert error, falling back to local', e);
    }
  }

  // Local check
  const allPayments = getLocalData<Payment[]>(STORAGE_KEYS.PAYMENTS, INITIAL_PAYMENTS);
  const exists = allPayments.some((p) => p.trx_id.toUpperCase() === trimmedTrxId);
  if (exists) {
    return { success: false, error: 'এই TrxID আগেই জমা দেওয়া হয়েছে।' };
  }

  const newPayment: Payment = {
    id: 'pay-' + Date.now(),
    user_id: paymentInput.user_id,
    method: paymentInput.method,
    sender_number: paymentInput.sender_number.trim(),
    trx_id: trimmedTrxId,
    amount: paymentInput.amount,
    status: 'pending',
    created_at: new Date().toISOString(),
    user: paymentInput.user_info
  };

  allPayments.unshift(newPayment);
  setLocalData(STORAGE_KEYS.PAYMENTS, allPayments);
  return { success: true, payment: newPayment };
}

export async function updatePaymentStatus(
  paymentId: string,
  status: 'approved' | 'rejected',
  admin_note?: string
): Promise<Payment | null> {
  const reviewed_at = new Date().toISOString();

  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('payments')
        .update({
          status,
          reviewed_at,
          ...(admin_note !== undefined ? { admin_note } : {})
        })
        .eq('id', paymentId)
        .select()
        .single();
      if (!error && data) {
        return data;
      }
    } catch (e) {
      console.warn('Supabase update payment error, falling back to local', e);
    }
  }

  const all = getLocalData<Payment[]>(STORAGE_KEYS.PAYMENTS, INITIAL_PAYMENTS);
  const index = all.findIndex((p) => p.id === paymentId);
  if (index === -1) return null;

  all[index] = {
    ...all[index],
    status,
    reviewed_at,
    admin_note: status === 'rejected' ? admin_note : all[index].admin_note
  };

  setLocalData(STORAGE_KEYS.PAYMENTS, all);
  return all[index];
}

// -----------------------------------------------------------------------------
// Signed ZIP URL
// -----------------------------------------------------------------------------
export async function getSignedZipUrl(zipPath: string): Promise<string> {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .storage
        .from('theme-zips')
        .createSignedUrl(zipPath, 60);

      if (!error && data?.signedUrl) {
        return data.signedUrl;
      }
    } catch (e) {
      console.warn('Supabase signed URL error, generating local blob link', e);
    }
  }

  // Simulated instant downloadable blob with readme for evaluation preview
  const sampleReadme = `Nexbit Live - প্রিমিয়াম Laravel থিম প্যাকেজ
=========================================
থিমের পাথ: ${zipPath}
ডাউনলোডের সময়: ${new Date().toLocaleString()}
লাইসেন্স: ১ বার ক্রয়ে আজীবন ব্যবহার

ইনস্টলেশন নির্দেশিকা:
1. সার্ভার cPanel বা VPS-এ ফাইল আপলোড করে unzip করুন।
2. root ডিরেক্টরিতে .env ফাইল তৈরি করে DB_DATABASE, DB_USERNAME, DB_PASSWORD কনফিগার করুন।
3. টার্মিনালে রান করুন:
   composer install
   php artisan key:generate
   php artisan migrate --seed
   php artisan storage:link
4. আপনার সাইট লাইভ হয়ে যাবে!

সাপোর্ট ও যোগাযোগ: 01647651231
Nexbit Live (সর্বস্বত্ব সংরক্ষিত)
`;
  const blob = new Blob([sampleReadme], { type: 'application/octet-stream' });
  return URL.createObjectURL(blob);
}

// -----------------------------------------------------------------------------
// Netlify Hosting Orders (1-Year Validity + Full Hosting Management)
// -----------------------------------------------------------------------------
const HOSTING_OVERRIDES_KEY = 'nexbit_hosting_user_overrides';

function getHostingOverrides(): Record<string, Partial<HostingOrder>> {
  return getLocalData<Record<string, Partial<HostingOrder>>>(HOSTING_OVERRIDES_KEY, {});
}

function setHostingOverride(orderId: string, patch: Partial<HostingOrder>) {
  const current = getHostingOverrides();
  current[orderId] = { ...(current[orderId] || {}), ...patch };
  setLocalData(HOSTING_OVERRIDES_KEY, current);
}

function mergeHostingOrders(lists: HostingOrder[][]): HostingOrder[] {
  const map = new Map<string, HostingOrder>();
  for (const list of lists) {
    for (const item of list) {
      const key = item.trx_id ? item.trx_id.toUpperCase() : item.id;
      if (!map.has(key)) {
        map.set(key, item);
      }
    }
  }
  return Array.from(map.values()).sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
}

export async function fetchAllHostingOrders(): Promise<HostingOrder[]> {
  const collected: HostingOrder[][] = [];

  if (isSupabaseConfigured) {
    // 1. Try dedicated hosting_orders table if available
    try {
      const { data, error } = await supabase
        .from('hosting_orders')
        .select('*, profiles(full_name, email, phone)')
        .order('created_at', { ascending: false });

      if (!error && data) {
        collected.push(
          data.map((o: any) => ({
            ...o,
            user: o.profiles
              ? {
                  full_name: o.profiles.full_name,
                  email: o.profiles.email,
                  phone: o.profiles.phone
                }
              : undefined
          }))
        );
      }
    } catch {
      // ignore if hosting_orders table doesn't exist yet
    }

    // 2. Also fetch hosting orders stored in Supabase payments table via HOSTING_META::
    try {
      const { data: payRows, error: payErr } = await supabase
        .from('payments')
        .select('*, profiles(full_name, email, phone)')
        .like('admin_note', `${HOSTING_META_PREFIX}%`)
        .order('created_at', { ascending: false });

      if (!payErr && payRows) {
        collected.push(payRows.map(parseHostingFromPaymentRow));
      }
    } catch (e) {
      console.warn('Supabase payments hosting bridge query error', e);
    }

    const localOrders = getLocalData<HostingOrder[]>(STORAGE_KEYS.HOSTING_ORDERS, INITIAL_HOSTING_ORDERS);
    if (localOrders.length > 0) {
      collected.push(localOrders);
    }

    return mergeHostingOrders(collected);
  }

  return getLocalData<HostingOrder[]>(STORAGE_KEYS.HOSTING_ORDERS, INITIAL_HOSTING_ORDERS);
}

export async function fetchUserHostingOrders(userId: string): Promise<HostingOrder[]> {
  const collected: HostingOrder[][] = [];
  const overrides = getHostingOverrides();

  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('hosting_orders')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (!error && data) {
        collected.push(data);
      }
    } catch {
      // ignore if hosting_orders table doesn't exist
    }

    try {
      const { data: payRows, error: payErr } = await supabase
        .from('payments')
        .select('*')
        .eq('user_id', userId)
        .like('admin_note', `${HOSTING_META_PREFIX}%`)
        .order('created_at', { ascending: false });

      if (!payErr && payRows) {
        collected.push(payRows.map(parseHostingFromPaymentRow));
      }
    } catch (e) {
      console.warn('Supabase user hosting bridge query error', e);
    }

    const localOrders = getLocalData<HostingOrder[]>(STORAGE_KEYS.HOSTING_ORDERS, INITIAL_HOSTING_ORDERS).filter(
      (o) => o.user_id === userId
    );
    if (localOrders.length > 0) {
      collected.push(localOrders);
    }
    return mergeHostingOrders(collected).map((o) =>
      overrides[o.id] ? { ...o, ...overrides[o.id] } : o
    );
  }

  const all = getLocalData<HostingOrder[]>(STORAGE_KEYS.HOSTING_ORDERS, INITIAL_HOSTING_ORDERS);
  return all.filter((o) => o.user_id === userId);
}

export async function submitHostingOrder(orderInput: {
  user_id: string;
  package_id: string;
  package_name: string;
  storage_gb: number;
  amount: number;
  method: 'bkash' | 'nagad';
  sender_number: string;
  trx_id: string;
  domain_or_note?: string;
  user_info?: { full_name?: string; email?: string; phone?: string };
}): Promise<{ success: boolean; error?: string; order?: HostingOrder }> {
  const trimmedTrxId = orderInput.trx_id.trim().toUpperCase();

  if (isSupabaseConfigured) {
    // Check duplicates in payments table first (always exists in Supabase)
    try {
      const { data: existingPay } = await supabase
        .from('payments')
        .select('id')
        .eq('trx_id', trimmedTrxId)
        .maybeSingle();

      if (existingPay) {
        return { success: false, error: 'এই TrxID আগেই ব্যবহার করা হয়েছে।' };
      }
    } catch {
      // ignore
    }

    // Check duplicates in hosting_orders table if it exists
    try {
      const { data: existingHosting } = await supabase
        .from('hosting_orders')
        .select('id')
        .eq('trx_id', trimmedTrxId)
        .maybeSingle();

      if (existingHosting) {
        return { success: false, error: 'এই TrxID আগেই জমা দেওয়া হয়েছে।' };
      }
    } catch {
      // ignore
    }

    // Try inserting into dedicated hosting_orders table
    try {
      const { data, error } = await supabase
        .from('hosting_orders')
        .insert([
          {
            user_id: orderInput.user_id,
            package_id: orderInput.package_id,
            package_name: orderInput.package_name,
            storage_gb: orderInput.storage_gb,
            amount: orderInput.amount,
            method: orderInput.method,
            sender_number: orderInput.sender_number.trim(),
            trx_id: trimmedTrxId,
            domain_or_note: orderInput.domain_or_note?.trim() || '',
            custom_domain: orderInput.domain_or_note?.trim() || '',
            ssl_status: 'pending',
            deploy_status: 'setting_up',
            status: 'pending'
          }
        ])
        .select()
        .single();

      if (!error && data) {
        return { success: true, order: data };
      }
    } catch {
      // fall through to Supabase payments bridge
    }

    // Bridge fallback: Store directly in Supabase `payments` table with HOSTING_META::
    // Ensures 100% real-time sync to Admin Panel even if `hosting_orders` table wasn't created in SQL yet!
    try {
      const metaString = serializeHostingMeta({
        package_id: orderInput.package_id,
        package_name: orderInput.package_name,
        storage_gb: orderInput.storage_gb,
        domain_or_note: orderInput.domain_or_note?.trim() || '',
        custom_domain: orderInput.domain_or_note?.trim() || '',
        ssl_status: 'pending',
        deploy_status: 'setting_up'
      });

      const { data: bridgedRow, error: bridgeErr } = await supabase
        .from('payments')
        .insert([
          {
            user_id: orderInput.user_id,
            method: orderInput.method,
            sender_number: orderInput.sender_number.trim(),
            trx_id: trimmedTrxId,
            amount: orderInput.amount,
            status: 'pending',
            admin_note: metaString
          }
        ])
        .select()
        .single();

      if (!bridgeErr && bridgedRow) {
        return { success: true, order: parseHostingFromPaymentRow(bridgedRow) };
      }
      if (bridgeErr) {
        return { success: false, error: bridgeErr.message };
      }
    } catch (e: any) {
      console.warn('Supabase hosting bridge insert error, falling back to local', e);
    }
  }

  // Local fallback when Supabase is not configured
  const allPayments = getLocalData<Payment[]>(STORAGE_KEYS.PAYMENTS, INITIAL_PAYMENTS);
  const allOrders = getLocalData<HostingOrder[]>(STORAGE_KEYS.HOSTING_ORDERS, INITIAL_HOSTING_ORDERS);

  if (
    allOrders.some((o) => o.trx_id.toUpperCase() === trimmedTrxId) ||
    allPayments.some((p) => p.trx_id.toUpperCase() === trimmedTrxId)
  ) {
    return { success: false, error: 'এই TrxID আগেই জমা দেওয়া হয়েছে।' };
  }

  const newOrder: HostingOrder = {
    id: 'host-' + Date.now(),
    user_id: orderInput.user_id,
    package_id: orderInput.package_id,
    package_name: orderInput.package_name,
    storage_gb: orderInput.storage_gb,
    amount: orderInput.amount,
    method: orderInput.method,
    sender_number: orderInput.sender_number.trim(),
    trx_id: trimmedTrxId,
    domain_or_note: orderInput.domain_or_note?.trim() || '',
    custom_domain: orderInput.domain_or_note?.trim() || '',
    ssl_status: 'pending',
    deploy_status: 'setting_up',
    status: 'pending',
    created_at: new Date().toISOString(),
    user: orderInput.user_info
  };

  allOrders.unshift(newOrder);
  setLocalData(STORAGE_KEYS.HOSTING_ORDERS, allOrders);
  return { success: true, order: newOrder };
}

export async function updateHostingOrderStatus(
  orderId: string,
  status: 'approved' | 'rejected',
  admin_note?: string
): Promise<HostingOrder | null> {
  const now = new Date();
  const reviewed_at = now.toISOString();
  const activated_at = status === 'approved' ? reviewed_at : undefined;
  const expiresDate = new Date(now);
  expiresDate.setFullYear(expiresDate.getFullYear() + 1);
  const expires_at = status === 'approved' ? expiresDate.toISOString() : undefined;

  const defaultDns = 'A Record: 75.2.60.5 | CNAME: apex-loadbalancer.netlify.com';

  if (isSupabaseConfigured) {
    // 1. Try dedicated hosting_orders table
    try {
      const updatePayload: any = {
        status,
        reviewed_at,
        ...(admin_note !== undefined ? { admin_note } : {})
      };
      if (status === 'approved') {
        updatePayload.activated_at = activated_at;
        updatePayload.expires_at = expires_at;
        updatePayload.ssl_status = 'active';
        updatePayload.deploy_status = 'live';
        updatePayload.dns_records = defaultDns;
      }

      const { data, error } = await supabase
        .from('hosting_orders')
        .update(updatePayload)
        .eq('id', orderId)
        .select('*, profiles(full_name, email, phone)')
        .single();

      if (!error && data) {
        return {
          ...data,
          user: (data as any).profiles
            ? {
                full_name: (data as any).profiles.full_name,
                email: (data as any).profiles.email,
                phone: (data as any).profiles.phone
              }
            : undefined
        };
      }
    } catch {
      // fall through to payments bridge
    }

    // 2. Try updating bridged row in Supabase `payments` table
    try {
      const { data: existingRow } = await supabase
        .from('payments')
        .select('*')
        .eq('id', orderId)
        .maybeSingle();

      if (existingRow && isHostingMetaNote(existingRow.admin_note)) {
        const parsed = parseHostingFromPaymentRow(existingRow);
        const updatedMeta = serializeHostingMeta({
          package_id: parsed.package_id,
          package_name: parsed.package_name,
          storage_gb: parsed.storage_gb,
          domain_or_note: parsed.domain_or_note,
          site_url: parsed.site_url,
          custom_domain: parsed.custom_domain,
          netlify_email: parsed.netlify_email,
          dns_records: parsed.dns_records || (status === 'approved' ? defaultDns : ''),
          ssl_status: status === 'approved' ? 'active' : parsed.ssl_status,
          deploy_status: status === 'approved' ? 'live' : parsed.deploy_status,
          admin_setup_note: parsed.admin_setup_note,
          activated_at: status === 'approved' ? activated_at : parsed.activated_at,
          expires_at: status === 'approved' ? expires_at : parsed.expires_at,
          reject_reason: status === 'rejected' ? admin_note : parsed.admin_note
        });

        const { data: updatedPay, error: upErr } = await supabase
          .from('payments')
          .update({
            status,
            reviewed_at,
            admin_note: updatedMeta
          })
          .eq('id', orderId)
          .select('*, profiles(full_name, email, phone)')
          .single();

        if (!upErr && updatedPay) {
          return parseHostingFromPaymentRow(updatedPay);
        }
      }
    } catch (e) {
      console.warn('Supabase update hosting bridge error, falling back to local', e);
    }
  }

  const all = getLocalData<HostingOrder[]>(STORAGE_KEYS.HOSTING_ORDERS, INITIAL_HOSTING_ORDERS);
  const index = all.findIndex((o) => o.id === orderId);
  if (index === -1) return null;

  all[index] = {
    ...all[index],
    status,
    reviewed_at,
    activated_at: status === 'approved' ? activated_at : all[index].activated_at,
    expires_at: status === 'approved' ? expires_at : all[index].expires_at,
    ssl_status: status === 'approved' ? 'active' : all[index].ssl_status,
    deploy_status: status === 'approved' ? 'live' : all[index].deploy_status,
    dns_records: all[index].dns_records || (status === 'approved' ? defaultDns : ''),
    admin_note: status === 'rejected' ? admin_note : all[index].admin_note
  };

  setLocalData(STORAGE_KEYS.HOSTING_ORDERS, all);
  return all[index];
}

export async function updateHostingOrderDetails(
  orderId: string,
  updates: Partial<
    Pick<
      HostingOrder,
      | 'site_url'
      | 'custom_domain'
      | 'domain_or_note'
      | 'netlify_email'
      | 'dns_records'
      | 'ssl_status'
      | 'deploy_status'
      | 'admin_setup_note'
      | 'expires_at'
    >
  >,
  fallbackSnapshot?: HostingOrder
): Promise<HostingOrder | null> {
  if (isSupabaseConfigured) {
    // 1. Try dedicated hosting_orders table
    try {
      const { data, error } = await supabase
        .from('hosting_orders')
        .update(updates)
        .eq('id', orderId)
        .select('*, profiles(full_name, email, phone)')
        .single();

      if (!error && data) {
        return {
          ...data,
          user: (data as any).profiles
            ? {
                full_name: (data as any).profiles.full_name,
                email: (data as any).profiles.email,
                phone: (data as any).profiles.phone
              }
            : undefined
        };
      }
    } catch {
      // fall through to payments bridge
    }

    // 2. Try updating bridged row in Supabase `payments` table (succeeds for Admins)
    try {
      const { data: existingRow } = await supabase
        .from('payments')
        .select('*')
        .eq('id', orderId)
        .maybeSingle();

      if (existingRow && isHostingMetaNote(existingRow.admin_note)) {
        const parsed = parseHostingFromPaymentRow(existingRow);
        const merged = { ...parsed, ...updates };
        const updatedMeta = serializeHostingMeta({
          package_id: merged.package_id,
          package_name: merged.package_name,
          storage_gb: merged.storage_gb,
          domain_or_note: merged.domain_or_note,
          site_url: merged.site_url,
          custom_domain: merged.custom_domain,
          netlify_email: merged.netlify_email,
          dns_records: merged.dns_records,
          ssl_status: merged.ssl_status,
          deploy_status: merged.deploy_status,
          admin_setup_note: merged.admin_setup_note,
          activated_at: merged.activated_at,
          expires_at: merged.expires_at,
          reject_reason: merged.admin_note
        });

        const { data: updatedPay, error: upErr } = await supabase
          .from('payments')
          .update({ admin_note: updatedMeta })
          .eq('id', orderId)
          .select('*, profiles(full_name, email, phone)')
          .single();

        if (!upErr && updatedPay) {
          return parseHostingFromPaymentRow(updatedPay);
        }
      }
    } catch (e) {
      console.warn('Supabase update hosting details error, falling back to local', e);
    }
  }

  const all = getLocalData<HostingOrder[]>(STORAGE_KEYS.HOSTING_ORDERS, INITIAL_HOSTING_ORDERS);
  const index = all.findIndex((o) => o.id === orderId);
  if (index !== -1) {
    all[index] = {
      ...all[index],
      ...updates
    };
    setLocalData(STORAGE_KEYS.HOSTING_ORDERS, all);
    return all[index];
  }

  // Fallback override when order lives in Supabase `payments` bridge and user (non-admin) edits custom_domain
  setHostingOverride(orderId, updates);
  if (fallbackSnapshot) {
    return { ...fallbackSnapshot, ...updates };
  }
  return null;
}
