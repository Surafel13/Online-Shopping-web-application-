import { useState, useEffect, useId, type FormEvent, type ReactNode } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  User, FileText, MapPin, ShieldCheck, LogOut, Package, Heart, Star,
  Plus, Eye, EyeOff, CheckCircle2, Trash2, Pencil, ChevronRight,
} from 'lucide-react';
import type { RootState, AppDispatch } from '../redux/store';
import { logout, updateAuthUser, type AuthUser } from '../redux/slices/authSlice';
import { selectWishlistCount } from '../redux/slices/wishlistSlice';
import { showError, showSuccess } from '../redux/slices/uiSlice';
import { profileService, orderService } from '../services';
import { getApiErrorMessage } from '../lib/errors';
import { PageTransition } from '../components/layout/PageTransition';
import { LogoutDialog } from '../components/layout/LogoutDialog';
import { ConfirmDialog } from '../components/shared/ConfirmDialog';
import { UserAvatar } from '../components/shared/UserAvatar';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { cn } from '../lib/utils';
import type { ApiAddress, UserProfile } from '../types/api';
import type { IAddress, IChangePassword, IUpdateProfile } from '../types/user.types';

const NAV = [
  { id: 'overview', label: 'Overview', icon: User },
  { id: 'details', label: 'Personal details', icon: FileText },
  { id: 'addresses', label: 'Saved addresses', icon: MapPin },
  { id: 'security', label: 'Security', icon: ShieldCheck },
] as const;
type NavId = (typeof NAV)[number]['id'];
type PasswordField = keyof IChangePassword;
type ProfileProps = { profile: UserProfile; onProfileChange: (profile: UserProfile) => void };

const primaryBtn = 'rounded-xl bg-blue-600 text-white hover:bg-blue-700';
const fieldCls = 'h-11 rounded-xl';
const labelCls = 'mb-1.5 block text-sm font-medium';

function Card({ title, description, action, children, className }: {
  title: string; description?: string; action?: ReactNode; children: ReactNode; className?: string;
}) {
  return (
    <section className={cn('overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm', className)}>
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 bg-muted/20 px-5 py-4 sm:px-6">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
          {description && <p className="text-sm text-muted-foreground">{description}</p>}
        </div>
        {action}
      </header>
      <div className="p-5 sm:p-6">{children}</div>
    </section>
  );
}

function FormInput({ label, type = 'text', value, onChange, placeholder, optional, rightEl }: {
  label: string; type?: string; value: string; onChange: (v: string) => void;
  placeholder?: string; optional?: boolean; rightEl?: ReactNode;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className={labelCls}>
        {label}{optional && <span className="ml-1 font-normal text-muted-foreground">(optional)</span>}
      </label>
      <div className="relative">
        <Input
          id={id}
          name={label.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')}
          type={type}
          required={!optional}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={cn(fieldCls, rightEl && 'pr-11')}
        />
        {rightEl && <div className="absolute inset-y-0 right-3 flex items-center">{rightEl}</div>}
      </div>
    </div>
  );
}

const Saved = ({ text }: { text: string }) => (
  <span role="status" className="flex items-center gap-1.5 text-sm font-medium text-emerald-600">
    <CheckCircle2 className="h-4 w-4" /> {text}
  </span>
);

function AddressLines({ address, fallbackName }: { address: ApiAddress; fallbackName: string }) {
  return (
    <div className="space-y-0.5 break-words text-sm text-muted-foreground">
      <p className="font-medium text-foreground">{address.fullName || fallbackName}</p>
      {address.phone && <p>{address.phone}</p>}
      <p>{address.street}</p>
      <p>{address.city}, {address.state} {address.postalCode}</p>
      <p>{address.country}</p>
    </div>
  );
}

function Overview({ user, addresses, orders, wishlist, onNavigate }: {
  user: AuthUser | null; addresses: ApiAddress[]; orders: number; wishlist: number;
  onNavigate: (id: NavId) => void;
}) {
  const address = addresses.find((a) => a.isDefault) || addresses[0];
  const stats = [
    { label: 'Total orders', value: orders, icon: Package, to: '/orders' },
    { label: 'Wishlist', value: wishlist, icon: Heart, to: '/wishlist' },
    { label: 'Addresses', value: addresses.length, icon: MapPin },
    { label: 'Profile status', value: '85%', icon: Star, progress: 85 },
  ];
  const editBtn = (label: string, id: NavId) => (
    <Button variant="outline" size="sm" className="rounded-xl" onClick={() => onNavigate(id)}>{label}</Button>
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, to, progress }) => {
          const body = (
            <>
              <Icon className="mb-3 h-5 w-5 text-blue-600" />
              <p className="text-2xl font-bold tabular-nums">{value}</p>
              <p className="text-xs font-medium text-muted-foreground">{label}</p>
              {progress !== undefined && (
                <div className="mt-2 h-1.5 rounded-full bg-muted">
                  <div className="h-full rounded-full bg-blue-600" style={{ width: `${progress}%` }} />
                </div>
              )}
            </>
          );
          const cls = 'rounded-2xl border border-border/70 bg-card p-4 shadow-sm';
          return to ? (
            <Link key={label} to={to} className={cn(cls, 'transition-shadow hover:shadow-md')}>{body}</Link>
          ) : (
            <div key={label} className={cls}>{body}</div>
          );
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card title="Personal information" action={editBtn('Edit', 'details')}>
          <dl className="space-y-4 text-sm">
            {[['Full name', user?.name], ['Email address', user?.email]].map(([term, value]) => (
              <div key={term}>
                <dt className="text-muted-foreground">{term}</dt>
                <dd className="break-words font-medium">{value}</dd>
              </div>
            ))}
          </dl>
        </Card>
        <Card title="Default address" action={editBtn('Manage', 'addresses')}>
          {address ? (
            <AddressLines address={address} fallbackName={user?.name || 'User'} />
          ) : (
            <p className="text-sm text-muted-foreground">
              No saved address yet.
              <Button variant="link" className="ml-1 h-auto p-0" onClick={() => onNavigate('addresses')}>Add one</Button>
            </p>
          )}
        </Card>
      </div>

      <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white sm:p-8">
        <h2 className="text-xl font-bold">You're 250 points away from Diamond!</h2>
        <p className="mt-1 text-sm text-blue-100">Unlock free international shipping, early access, and a dedicated concierge.</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Button className="rounded-xl bg-white text-blue-700 hover:bg-blue-50">View rewards</Button>
          <Button variant="outline" className="rounded-xl border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white">How it works</Button>
        </div>
      </div>
    </div>
  );
}

function PersonalDetails({ profile, onProfileChange }: ProfileProps) {
  const dispatch = useDispatch<AppDispatch>();
  const toForm = (p: UserProfile): IUpdateProfile => ({ fullName: p.username, email: p.email, phone: p.phone || '' });
  const [form, setForm] = useState<IUpdateProfile>(() => toForm(profile));
  const [avatarFile, setAvatarFile] = useState<File | undefined>();
  const [saved, setSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const updated = await profileService.updateProfile(form, avatarFile);
      onProfileChange(updated);
      dispatch(updateAuthUser({ name: updated.username, email: updated.email, avatar: updated.profileImg }));
      dispatch(showSuccess('Profile updated successfully.'));
      setForm(toForm(updated));
      setAvatarFile(undefined);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      dispatch(showError(getApiErrorMessage(error, 'Failed to update profile.')));
    } finally {
      setIsSaving(false);
    }
  };

  const set = (key: keyof IUpdateProfile) => (v: string) => setForm((f) => ({ ...f, [key]: v }));

  return (
    <Card title="Personal details" description="Update your name, contact details and photo.">
      <form onSubmit={handleSave} className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <FormInput label="Full Name" value={form.fullName || ''} onChange={set('fullName')} placeholder="Jonathan Wright" />
          <FormInput label="Phone Number" value={form.phone || ''} onChange={set('phone')} placeholder="+1 555 0100" optional />
          <FormInput label="Email Address" type="email" value={form.email || ''} onChange={set('email')} placeholder="you@example.com" />
          <div>
            <label htmlFor="profile-image" className={labelCls}>Profile picture</label>
            <Input id="profile-image" name="avatar" type="file" accept="image/jpeg,image/png,image/webp"
              onChange={(e) => setAvatarFile(e.target.files?.[0])} className={fieldCls} />
            <p className="mt-1.5 text-xs text-muted-foreground">JPG, PNG, or WebP; up to 5 MB.</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-4 border-t border-border/60 pt-5">
          <Button type="submit" disabled={isSaving} className={primaryBtn}>{isSaving ? 'Saving...' : 'Save changes'}</Button>
          {saved && <Saved text="Saved!" />}
        </div>
      </form>
    </Card>
  );
}

const emptyAddress = (fullName = ''): IAddress => ({
  fullName, phone: '', country: '', city: '', state: '', street: '', postalCode: '', addressType: 'home', isDefault: false,
});

const ADDRESS_FIELDS = [
  ['fullName', 'Full Name', ''],
  ['phone', 'Phone Number', '+1 555 0100'],
  ['street', 'Street Address', '123 Main St, Suite 4'],
  ['city', 'City', 'San Francisco'],
  ['state', 'State / Province', 'California'],
  ['postalCode', 'Postal Code', '94105'],
  ['country', 'Country', 'United States'],
] as const;

function SavedAddresses({ profile, onProfileChange }: ProfileProps) {
  const dispatch = useDispatch<AppDispatch>();
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [draft, setDraft] = useState<IAddress>(() => emptyAddress(profile.username));
  const [isSaving, setIsSaving] = useState(false);
  const [toDelete, setToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const addresses = profile.addresses || [];

  const toPayload = (a: ApiAddress): IAddress => ({
    fullName: a.fullName || profile.username,
    phone: a.phone || profile.phone || '',
    street: a.street,
    city: a.city,
    state: a.state,
    postalCode: a.postalCode,
    country: a.country,
    addressType: a.addressType || 'home',
    isDefault: a.isDefault || false,
  });

  const openForm = (address?: ApiAddress) => {
    setEditId(address?._id || null);
    setDraft(address ? toPayload(address) : { ...emptyAddress(profile.username), isDefault: addresses.length === 0 });
    setShowForm(true);
  };
  const closeForm = () => { setShowForm(false); setEditId(null); };

  const deleteAddress = async () => {
    if (!toDelete) return;
    setIsDeleting(true);
    try {
      onProfileChange(await profileService.deleteAddress(toDelete));
      if (toDelete === editId) closeForm();
      dispatch(showSuccess('Address deleted.'));
    } catch (error) {
      dispatch(showError(getApiErrorMessage(error, 'Failed to delete address.')));
    } finally {
      setIsDeleting(false);
      setToDelete(null);
    }
  };

  const setDefault = async (address: ApiAddress) => {
    if (!address._id) return;
    try {
      onProfileChange(await profileService.updateAddress(address._id, { ...toPayload(address), isDefault: true }));
      dispatch(showSuccess('Default address updated.'));
    } catch (error) {
      dispatch(showError(getApiErrorMessage(error, 'Failed to update default address.')));
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      onProfileChange(editId
        ? await profileService.updateAddress(editId, draft)
        : await profileService.addAddress(draft));
      dispatch(showSuccess(editId ? 'Address updated.' : 'Address added.'));
      closeForm();
    } catch (error) {
      dispatch(showError(getApiErrorMessage(error, 'Failed to save address.')));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Card
      title="Saved addresses"
      description="Manage your delivery and billing addresses."
      action={<Button onClick={() => openForm()} className={cn(primaryBtn, 'gap-2')}><Plus className="h-4 w-4" /> Add address</Button>}
    >
      {showForm && (
        <form onSubmit={handleSave} className="mb-6 space-y-4 rounded-2xl border border-blue-600/30 bg-blue-500/5 p-4 sm:p-5">
          <h3 className="font-semibold">{editId ? 'Edit address' : 'Add new address'}</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            {ADDRESS_FIELDS.map(([key, label, placeholder]) => (
              <FormInput key={key} label={label} value={draft[key]} placeholder={placeholder || profile.username}
                onChange={(v) => setDraft((a) => ({ ...a, [key]: v }))} />
            ))}
            <label className="block">
              <span className={labelCls}>Address type</span>
              <select value={draft.addressType}
                onChange={(e) => setDraft((a) => ({ ...a, addressType: e.target.value as IAddress['addressType'] }))}
                className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                <option value="home">Home</option>
                <option value="work">Work</option>
                <option value="other">Other</option>
              </select>
            </label>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" className="h-4 w-4 accent-blue-600" checked={draft.isDefault}
              onChange={(e) => setDraft((a) => ({ ...a, isDefault: e.target.checked }))} />
            Set as default address
          </label>
          <div className="flex flex-wrap gap-3">
            <Button type="submit" disabled={isSaving} className={primaryBtn}>
              {isSaving ? 'Saving...' : editId ? 'Update address' : 'Save address'}
            </Button>
            <Button type="button" variant="outline" className="rounded-xl" disabled={isSaving} onClick={closeForm}>Cancel</Button>
          </div>
        </form>
      )}

      {addresses.length === 0 ? (
        <div className="rounded-2xl border border-dashed p-10 text-center">
          <MapPin className="mx-auto mb-3 h-10 w-10 text-muted-foreground/50" />
          <p className="font-semibold">No addresses saved yet.</p>
          <p className="mt-1 text-sm text-muted-foreground">Select "Add address" to save your first delivery address.</p>
        </div>
      ) : (
        <ul className="grid gap-4 xl:grid-cols-2">
          {addresses.map((address, index) => {
            const type = address.addressType || 'home';
            return (
              <li key={address._id || `${address.street}-${index}`}
                className={cn('flex flex-col rounded-2xl border p-5', address.isDefault ? 'border-blue-600/40 bg-blue-500/5' : 'border-border/70')}>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <h3 className="font-semibold capitalize">{type} address</h3>
                  {address.isDefault && <span className="rounded-full bg-blue-600 px-2.5 py-0.5 text-xs font-semibold text-white">Default</span>}
                </div>
                <div className="flex-1"><AddressLines address={address} fallbackName={profile.username} /></div>
                <div className="mt-4 flex flex-wrap gap-2 border-t border-border/60 pt-3">
                  <Button variant="ghost" size="sm" onClick={() => openForm(address)}><Pencil className="mr-1.5 h-3.5 w-3.5" />Edit</Button>
                  <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700"
                    onClick={() => address._id && setToDelete(address._id)}><Trash2 className="mr-1.5 h-3.5 w-3.5" />Delete</Button>
                  {!address.isDefault && (
                    <Button variant="ghost" size="sm" className="ml-auto" onClick={() => void setDefault(address)}>Set as default</Button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <ConfirmDialog open={!!toDelete} onOpenChange={(v) => !v && setToDelete(null)} title="Delete address"
        description="This address will be permanently removed." confirmLabel="Delete" tone="danger"
        isLoading={isDeleting} onConfirm={() => void deleteAddress()} />
    </Card>
  );
}

const PASSWORD_FIELDS = [
  ['currentPassword', 'Current Password', 'Enter your current password'],
  ['newPassword', 'New Password', 'Min. 8 characters'],
  ['confirmPassword', 'Confirm New Password', 'Repeat your new password'],
] as const;
const STRENGTH_LABELS = ['', 'Weak', 'Fair', 'Good', 'Strong'];
const STRENGTH_COLORS = ['', 'bg-red-500', 'bg-amber-500', 'bg-blue-500', 'bg-emerald-500'];
const emptyPasswords: IChangePassword = { currentPassword: '', newPassword: '', confirmPassword: '' };

function AccountSecurity() {
  const [form, setForm] = useState<IChangePassword>(emptyPasswords);
  const [show, setShow] = useState<Partial<Record<PasswordField, boolean>>>({});
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const score = [/.{8,}/, /[A-Z]/, /[0-9]/, /[^A-Za-z0-9]/].filter((rule) => rule.test(form.newPassword)).length;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (form.newPassword.length < 8) { setError('New password must be at least 8 characters.'); return; }
    if (form.newPassword !== form.confirmPassword) { setError('New passwords do not match.'); return; }
    setIsUpdating(true);
    try {
      await profileService.changePassword(form);
      setSaved(true);
      setForm(emptyPasswords);
      setTimeout(() => setSaved(false), 4000);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Failed to update password.'));
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card title="Account security" description="Keep your account safe by using a strong password.">
        <form onSubmit={handleSubmit} className="max-w-lg space-y-5">
          {PASSWORD_FIELDS.map(([key, label, placeholder]) => (
            <div key={key}>
              <FormInput label={label} placeholder={placeholder} value={form[key]}
                type={show[key] ? 'text' : 'password'}
                onChange={(v) => setForm((f) => ({ ...f, [key]: v }))}
                rightEl={
                  <button type="button" className="text-muted-foreground hover:text-foreground"
                    aria-label={`${show[key] ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
                    onClick={() => setShow((s) => ({ ...s, [key]: !s[key] }))}>
                    {show[key] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                } />
              {key === 'newPassword' && form.newPassword && (
                <div className="mt-2 flex items-center gap-3">
                  <div className="flex flex-1 gap-1">
                    {[1, 2, 3, 4].map((i) => (
                      <div key={i} className={cn('h-1 flex-1 rounded-full', i <= score ? STRENGTH_COLORS[score] : 'bg-muted')} />
                    ))}
                  </div>
                  <span className="text-xs font-medium">{STRENGTH_LABELS[score]}</span>
                </div>
              )}
            </div>
          ))}
          {error && <p role="alert" className="rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-2.5 text-sm text-red-600">{error}</p>}
          <div className="flex flex-wrap items-center gap-4">
            <Button type="submit" disabled={isUpdating} className={primaryBtn}>{isUpdating ? 'Updating...' : 'Update password'}</Button>
            {saved && <Saved text="Updated!" />}
          </div>
        </form>
      </Card>

      <Card title="Security tips">
        <ul className="list-disc space-y-2 pl-5 text-sm text-muted-foreground">
          <li>Use at least 8 characters with a mix of letters, numbers, and symbols.</li>
          <li>Never share your password with anyone.</li>
          <li>Use a unique password that you don't use on other websites.</li>
          <li>Enable two-factor authentication for extra security.</li>
        </ul>
      </Card>
    </div>
  );
}

export function Profile() {
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.auth);
  const wishlistCount = useSelector(selectWishlistCount);
  const [activeSection, setActiveSection] = useState<NavId>('overview');
  const [orderCount, setOrderCount] = useState(0);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(() =>
    user
      ? {
          _id: user.id, username: user.name, email: user.email, role: user.role, isActive: true,
          profileImg: user.avatar, permissionCodes: user.permissions, addresses: [],
          createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
        }
      : null,
  );
  const userId = user?.id;

  useEffect(() => {
    if (!userId) return;
    let isCurrent = true;
    profileService
      .getProfile()
      .then((next) => { if (isCurrent) setProfile(next); })
      .catch((error: unknown) => {
        if (isCurrent) dispatch(showError(getApiErrorMessage(error, 'Failed to load profile.')));
      });
    orderService
      .getMyOrders()
      .then((orders) => { if (isCurrent) setOrderCount(orders.length); })
      .catch((error: unknown) => {
        if (isCurrent) dispatch(showError(getApiErrorMessage(error, 'Failed to load order statistics.')));
      });
    return () => { isCurrent = false; };
  }, [dispatch, userId]);

  return (
    <PageTransition>
      <div className="border-b border-border/40 bg-gradient-to-b from-muted/30 to-background">
        <div className="container mx-auto max-w-screen-xl px-4 py-10 sm:px-6">
          <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs text-muted-foreground sm:text-sm">
            <Link to="/" className="hover:text-foreground">Home</Link>
            <ChevronRight className="h-3.5 w-3.5 opacity-50" />
            <span className="font-semibold text-foreground">My profile</span>
          </nav>
          <div className="flex flex-wrap items-center gap-4 sm:gap-6">
            <UserAvatar name={user?.name} src={user?.avatar} className="h-20 w-20 shrink-0 text-2xl" />
            <div className="min-w-0 flex-1">
              <h1 className="break-words text-3xl font-extrabold tracking-tight sm:text-4xl">{user?.name || 'User'}</h1>
              <p className="break-all text-muted-foreground">{user?.email}</p>
              <span className="mt-2 inline-block rounded-full bg-blue-500/10 px-3 py-0.5 text-xs font-semibold capitalize text-blue-600 dark:text-blue-400">
                {(user?.role || 'customer').replace('_', ' ')}
              </span>
            </div>
            <Button variant="outline" className="gap-2 rounded-xl text-red-600 hover:text-red-700" onClick={() => setLogoutOpen(true)}>
              <LogOut className="h-4 w-4" /> Log out
            </Button>
          </div>
        </div>
      </div>

      <Tabs value={activeSection} onValueChange={(v) => setActiveSection(v as NavId)}
        className="container mx-auto flex max-w-screen-xl flex-col gap-6 px-4 py-8 sm:px-6 lg:flex-row lg:items-start lg:gap-8">
        <TabsList className="h-auto w-full shrink-0 justify-start gap-1 overflow-x-auto rounded-2xl border border-border/70 bg-card p-2 lg:sticky lg:top-24 lg:w-60 lg:flex-col lg:items-stretch">
          {NAV.map(({ id, label, icon: Icon }) => (
            <TabsTrigger key={id} value={id}
              className="shrink-0 justify-start gap-2.5 rounded-xl px-3 py-2.5 data-[state=active]:bg-blue-600 data-[state=active]:text-white">
              <Icon className="h-4 w-4" /> {label}
            </TabsTrigger>
          ))}
        </TabsList>

        <div className="min-w-0 flex-1">
          <TabsContent value="overview" className="mt-0">
            <Overview user={user} addresses={profile?.addresses ?? []} orders={orderCount}
              wishlist={wishlistCount} onNavigate={setActiveSection} />
          </TabsContent>
          <TabsContent value="details" className="mt-0">
            {profile && <PersonalDetails profile={profile} onProfileChange={setProfile} />}
          </TabsContent>
          <TabsContent value="addresses" className="mt-0">
            {profile && <SavedAddresses profile={profile} onProfileChange={setProfile} />}
          </TabsContent>
          <TabsContent value="security" className="mt-0">
            <AccountSecurity />
          </TabsContent>
        </div>
      </Tabs>

      <LogoutDialog open={logoutOpen} onOpenChange={setLogoutOpen} onConfirm={() => dispatch(logout())} />
    </PageTransition>
  );
}
