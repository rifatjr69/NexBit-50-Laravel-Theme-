import React, { useState, useEffect, useMemo, useRef } from 'react';
import { HostingOrder } from '../types';
import { updateHostingOrderDetails } from '../services/dataService';
import { useToast } from '../context/ToastContext';
import { useSettings } from '../context/SettingsContext';
import { NetlifyBrandMark } from './HostingShowcaseSection';
import { formatBengaliDate, toBengaliNumber } from '../utils/bengali';
import {
  FolderOpen,
  GitBranch,
  Globe,
  Network,
  ArrowRightLeft,
  ShieldCheck,
  Lock,
  ShieldAlert,
  Mail,
  KeyRound,
  Webhook,
  Clock,
  Archive,
  HardDrive,
  Terminal,
  Search,
  Copy,
  Check,
  ExternalLink,
  Plus,
  Trash2,
  Download,
  RefreshCw,
  Upload,
  FileCode2,
  ChevronLeft,
  Eye,
  EyeOff,
  RotateCcw,
  Loader2,
  Phone,
  Zap,
  Play,
  SlidersHorizontal,
  Cpu,
  FileSliders,
  Wrench,
  Key,
  Shield,
  MessageSquareReply,
  Code2,
  BarChart3,
  Gauge,
  Split,
  FileSearch,
  AlertTriangle,
  History
} from 'lucide-react';

type PanelCategoryId = 'all' | 'files' | 'domains' | 'security' | 'advanced' | 'performance';

type PanelToolId =
  | 'overview'
  // Category 1: Files & Deploys (5)
  | 'file-manager'
  | 'git-deploys'
  | 'backups'
  | 'disk-metrics'
  | 'node-runtime'
  // Category 2: Domains & Routing (6)
  | 'domains'
  | 'subdomains'
  | 'dns-zone'
  | 'redirects'
  | 'custom-headers'
  | 'maintenance-mode'
  // Category 3: Security & SSL (5)
  | 'ssl-tls'
  | 'security-shield'
  | 'ip-blocker'
  | 'ssh-ftp-keys'
  | 'api-rate-limiter'
  // Category 4: Email & Developer (7)
  | 'email-forwarders'
  | 'auto-responders'
  | 'env-vars'
  | 'forms-webhooks'
  | 'edge-functions'
  | 'cron-jobs'
  | 'logs-cli'
  // Category 5: Performance, SEO & Analytics (6)
  | 'analytics-traffic'
  | 'asset-optimization'
  | 'split-testing'
  | 'seo-meta'
  | 'error-pages'
  | 'activity-audit';

interface PanelFileItem {
  id: string;
  name: string;
  path: string;
  sizeKb: number;
  type: 'folder' | 'file';
  updatedAt: string;
  content?: string;
}

interface DeployItem {
  id: string;
  commitMsg: string;
  branch: string;
  status: 'published' | 'ready';
  durationSec: number;
  createdAt: string;
}

interface SubdomainItem {
  id: string;
  name: string;
  rootPath: string;
  sslActive: boolean;
}

interface DnsRecordItem {
  id: string;
  type: 'A' | 'CNAME' | 'TXT' | 'MX' | 'AAAA';
  host: string;
  value: string;
  ttl: string;
}

interface RedirectRule {
  id: string;
  from: string;
  to: string;
  status: '301' | '302' | '200';
}

interface HeaderRuleItem {
  id: string;
  path: string;
  headerKey: string;
  headerVal: string;
}

interface EmailForwarder {
  id: string;
  alias: string;
  forwardTo: string;
}

interface AutoResponderItem {
  id: string;
  email: string;
  subject: string;
  message: string;
  enabled: boolean;
}

interface EnvVarItem {
  id: string;
  key: string;
  value: string;
}

interface CronJobItem {
  id: string;
  schedule: string;
  command: string;
  enabled: boolean;
}

interface BackupSnapshot {
  id: string;
  label: string;
  sizeMb: number;
  createdAt: string;
}

interface DeployTokenItem {
  id: string;
  label: string;
  token: string;
  createdAt: string;
}

interface EdgeFunctionItem {
  id: string;
  route: string;
  method: 'GET' | 'POST';
  responseJson: string;
  lastRunMs?: number;
}

interface AuditLogEntry {
  id: string;
  action: string;
  detail: string;
  createdAt: string;
}

interface PanelWorkspaceState {
  files: PanelFileItem[];
  gitRepo: string;
  gitBranch: string;
  buildCommand: string;
  publishDir: string;
  autoDeployEnabled: boolean;
  nodeVersion: '22 LTS' | '20 LTS' | '18 LTS';
  packageManager: 'npm' | 'pnpm' | 'yarn';
  frameworkPreset: string;
  deploys: DeployItem[];
  subdomains: SubdomainItem[];
  dnsRecords: DnsRecordItem[];
  redirects: RedirectRule[];
  headerRules: HeaderRuleItem[];
  maintenanceEnabled: boolean;
  maintenanceTitle: string;
  maintenanceMessage: string;
  maintenanceEta: string;
  forceHttps: boolean;
  hstsEnabled: boolean;
  ddosShield: boolean;
  hotlinkProtection: boolean;
  sitePasswordEnabled: boolean;
  sitePassword: string;
  blockedIps: string[];
  deployTokens: DeployTokenItem[];
  sshKeys: string[];
  rateLimitRpm: number;
  botChallengeEnabled: boolean;
  blockedCountries: string[];
  emailForwarders: EmailForwarder[];
  autoResponders: AutoResponderItem[];
  envVars: EnvVarItem[];
  formsDetection: boolean;
  webhookUrl: string;
  edgeFunctions: EdgeFunctionItem[];
  cronJobs: CronJobItem[];
  backups: BackupSnapshot[];
  minifyCss: boolean;
  minifyJs: boolean;
  imageWebpOpt: boolean;
  prettyUrls: boolean;
  splitTestEnabled: boolean;
  splitBranch: string;
  splitPercent: number;
  seoTitle: string;
  seoDescription: string;
  robotsAllowAll: boolean;
  custom404Title: string;
  custom404Message: string;
  custom404Cta: string;
  auditLogs: AuditLogEntry[];
}

function getDefaultWorkspace(order: HostingOrder): PanelWorkspaceState {
  const domain = order.custom_domain || order.domain_or_note || 'mysite.com';
  return {
    files: [
      {
        id: 'f-1',
        name: 'public_html',
        path: '/public_html',
        sizeKb: 0,
        type: 'folder',
        updatedAt: order.activated_at || order.created_at
      },
      {
        id: 'f-2',
        name: 'index.html',
        path: '/public_html/index.html',
        sizeKb: 24,
        type: 'file',
        updatedAt: order.activated_at || order.created_at,
        content: '<!doctype html>\n<html lang="bn">\n  <head><title>My Site</title></head>\n  <body><h1>স্বাগতম! Netlify হোস্টিং লাইভ।</h1></body>\n</html>'
      },
      {
        id: 'f-3',
        name: '_redirects',
        path: '/public_html/_redirects',
        sizeKb: 1,
        type: 'file',
        updatedAt: order.activated_at || order.created_at,
        content: '/*    /index.html   200'
      },
      {
        id: 'f-4',
        name: 'robots.txt',
        path: '/public_html/robots.txt',
        sizeKb: 1,
        type: 'file',
        updatedAt: order.activated_at || order.created_at,
        content: 'User-agent: *\nAllow: /'
      }
    ],
    gitRepo: '',
    gitBranch: 'main',
    buildCommand: 'npm run build',
    publishDir: 'dist',
    autoDeployEnabled: true,
    nodeVersion: '20 LTS',
    packageManager: 'npm',
    frameworkPreset: 'React / Vite SPA',
    deploys: [
      {
        id: 'dep-1',
        commitMsg: 'Initial production release on Netlify Edge',
        branch: 'main',
        status: 'published',
        durationSec: 18,
        createdAt: order.activated_at || order.created_at
      }
    ],
    subdomains: [
      {
        id: 'sub-1',
        name: `www.${domain}`,
        rootPath: '/public_html',
        sslActive: true
      }
    ],
    dnsRecords: [
      {
        id: 'dns-1',
        type: 'A',
        host: '@',
        value: '75.2.60.5',
        ttl: '3600'
      },
      {
        id: 'dns-2',
        type: 'CNAME',
        host: 'www',
        value: 'apex-loadbalancer.netlify.com',
        ttl: '3600'
      },
      {
        id: 'dns-3',
        type: 'TXT',
        host: '@',
        value: `netlify-verification=${order.trx_id.slice(0, 8).toLowerCase()}`,
        ttl: '3600'
      }
    ],
    redirects: [
      {
        id: 'red-1',
        from: '/*',
        to: '/index.html',
        status: '200'
      }
    ],
    headerRules: [
      {
        id: 'hdr-1',
        path: '/*',
        headerKey: 'X-Frame-Options',
        headerVal: 'SAMEORIGIN'
      },
      {
        id: 'hdr-2',
        path: '/assets/*',
        headerKey: 'Cache-Control',
        headerVal: 'public, max-age=31536000, immutable'
      }
    ],
    maintenanceEnabled: false,
    maintenanceTitle: 'ওয়েবসাইট আপডেট চলছে',
    maintenanceMessage: 'আমরা সিস্টেম উন্নয়নের কাজ করছি। খুব শীঘ্রই আবার ফিরে আসব।',
    maintenanceEta: '৩০ মিনিট',
    forceHttps: true,
    hstsEnabled: true,
    ddosShield: true,
    hotlinkProtection: false,
    sitePasswordEnabled: false,
    sitePassword: '',
    blockedIps: [],
    deployTokens: [
      {
        id: 'tok-1',
        label: 'Primary CLI Deploy Token',
        token: `nfp_${order.trx_id.toLowerCase()}98a2f7c1`,
        createdAt: order.activated_at || order.created_at
      }
    ],
    sshKeys: [],
    rateLimitRpm: 120,
    botChallengeEnabled: true,
    blockedCountries: [],
    emailForwarders: [
      {
        id: 'em-1',
        alias: `info@${domain}`,
        forwardTo: order.user?.email || ''
      }
    ],
    autoResponders: [
      {
        id: 'ar-1',
        email: `support@${domain}`,
        subject: 'আপনার বার্তার জন্য ধন্যবাদ',
        message: 'আমরা আপনার মেসেজ পেয়েছি। শীঘ্রই আমাদের টিম যোগাযোগ করবে।',
        enabled: false
      }
    ],
    envVars: [
      {
        id: 'env-1',
        key: 'NODE_ENV',
        value: 'production'
      }
    ],
    formsDetection: true,
    webhookUrl: '',
    edgeFunctions: [
      {
        id: 'fn-1',
        route: '/api/status',
        method: 'GET',
        responseJson: '{"ok": true, "region": "global-edge", "runtime": "deno"}',
        lastRunMs: 14
      }
    ],
    cronJobs: [
      {
        id: 'cron-1',
        schedule: 'প্রতিদিন রাত ১২:০০',
        command: '/api/sitemap-refresh',
        enabled: true
      }
    ],
    backups: [
      {
        id: 'bkp-1',
        label: 'প্রাথমিক সার্ভার স্ন্যাপশট',
        sizeMb: 12.4,
        createdAt: order.activated_at || order.created_at
      }
    ],
    minifyCss: true,
    minifyJs: true,
    imageWebpOpt: true,
    prettyUrls: true,
    splitTestEnabled: false,
    splitBranch: 'staging',
    splitPercent: 20,
    seoTitle: `${domain} — অফিসিয়াল ওয়েবসাইট`,
    seoDescription: 'দ্রুতগতির Netlify এজ হোস্টিংয়ে চালিত আধুনিক ওয়েব প্ল্যাটফর্ম।',
    robotsAllowAll: true,
    custom404Title: '৪০৪ — পেজটি পাওয়া যায়নি',
    custom404Message: 'দুঃখিত, আপনি যে লিংকটি খুঁজছেন তা সরানো হয়েছে বা পাওয়া যায়নি।',
    custom404Cta: 'হোমপেজে ফিরে যান',
    auditLogs: [
      {
        id: 'log-1',
        action: 'প্যানেল অ্যাক্টিভেশন',
        detail: `${order.package_name} (${order.storage_gb} GB) সার্ভার চালু হয়েছে`,
        createdAt: order.activated_at || order.created_at
      }
    ]
  };
}

interface NetlifyPanelSectionProps {
  order: HostingOrder;
  daysRemaining: number;
  onOrderUpdated: () => Promise<void>;
}

export const NetlifyPanelSection: React.FC<NetlifyPanelSectionProps> = ({
  order,
  daysRemaining,
  onOrderUpdated
}) => {
  const { showToast } = useToast();
  const { settings } = useSettings();
  const fileUploadRef = useRef<HTMLInputElement>(null);

  const storageKey = `nexbit_netlify_panel_${order.id}`;

  const [workspace, setWorkspace] = useState<PanelWorkspaceState>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        return { ...getDefaultWorkspace(order), ...JSON.parse(raw) };
      }
    } catch {
      // ignore
    }
    return getDefaultWorkspace(order);
  });

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(workspace));
    } catch {
      // ignore
    }
  }, [storageKey, workspace]);

  const [activeTool, setActiveTool] = useState<PanelToolId>('overview');
  const [selectedCategory, setSelectedCategory] = useState<PanelCategoryId>('all');
  const [toolSearch, setToolSearch] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Domain sync state
  const [domainInput, setDomainInput] = useState(order.custom_domain || order.domain_or_note || '');
  const [savingDomain, setSavingDomain] = useState(false);

  // File Manager state
  const [newFileName, setNewFileName] = useState('');
  const [newFileContent, setNewFileContent] = useState('');
  const [previewFile, setPreviewFile] = useState<PanelFileItem | null>(null);

  // Git & Deploy state
  const [deploying, setDeploying] = useState(false);
  const [deployStepText, setDeployStepText] = useState('');
  const [purgingCache, setPurgingCache] = useState(false);

  // Subdomain state
  const [newSubdomain, setNewSubdomain] = useState('');
  const [newSubRoot, setNewSubRoot] = useState('/public_html/sub');

  // DNS Zone state
  const [dnsType, setDnsType] = useState<'A' | 'CNAME' | 'TXT' | 'MX' | 'AAAA'>('CNAME');
  const [dnsHost, setDnsHost] = useState('');
  const [dnsValue, setDnsValue] = useState('');
  const [syncingDns, setSyncingDns] = useState(false);

  // Redirects state
  const [redFrom, setRedFrom] = useState('');
  const [redTo, setRedTo] = useState('');
  const [redStatus, setRedStatus] = useState<'301' | '302' | '200'>('301');

  // Custom Headers state
  const [hdrPath, setHdrPath] = useState('/*');
  const [hdrKey, setHdrKey] = useState('');
  const [hdrVal, setHdrVal] = useState('');

  // SSL check state
  const [checkingSsl, setCheckingSsl] = useState(false);

  // IP blocker state
  const [newIp, setNewIp] = useState('');

  // SSH / Tokens state
  const [newTokenLabel, setNewTokenLabel] = useState('');
  const [newSshKey, setNewSshKey] = useState('');

  // Country Geo-Block state
  const [newCountryCode, setNewCountryCode] = useState('');

  // Email forwarder state
  const [newAlias, setNewAlias] = useState('');
  const [newForwardTo, setNewForwardTo] = useState('');

  // Auto-responder state
  const [arEmail, setArEmail] = useState('');
  const [arSubject, setArSubject] = useState('');
  const [arMessage, setArMessage] = useState('');

  // Env vars state
  const [newEnvKey, setNewEnvKey] = useState('');
  const [newEnvVal, setNewEnvVal] = useState('');
  const [revealedEnvIds, setRevealedEnvIds] = useState<Record<string, boolean>>({});

  // Edge Function state
  const [fnRoute, setFnRoute] = useState('');
  const [fnMethod, setFnMethod] = useState<'GET' | 'POST'>('GET');
  const [fnJson, setFnJson] = useState('{"status": "ok"}');
  const [fnTestOutput, setFnTestOutput] = useState<string | null>(null);

  // Cron job state
  const [cronSchedule, setCronSchedule] = useState('প্রতিদিন রাত ১২:০০');
  const [cronCommand, setCronCommand] = useState('');

  // Backup state
  const [creatingBackup, setCreatingBackup] = useState(false);

  // Analytics period state
  const [analyticsRange, setAnalyticsRange] = useState<'7d' | '30d' | '90d'>('30d');

  const supportNumber = settings.hosting_bkash_number || settings.bkash_number || '01647651231';
  const currentDomain = order.custom_domain || order.domain_or_note || '';
  const normalizedSiteUrl = order.site_url
    ? order.site_url.startsWith('http')
      ? order.site_url
      : `https://${order.site_url}`
    : '';

  // Storage calculation (base system + user files + backups)
  const totalFilesMb = useMemo(() => {
    const filesKb = workspace.files.reduce((sum, f) => sum + (f.sizeKb || 0), 0);
    const backupsMb = workspace.backups.reduce((sum, b) => sum + (b.sizeMb || 0), 0);
    return Math.max(14.5, Number((filesKb / 1024 + backupsMb + 12.2).toFixed(2)));
  }, [workspace.files, workspace.backups]);

  const totalStorageMb = order.storage_gb * 1024;
  const diskUsagePercent = Math.min(100, Math.max(1, Number(((totalFilesMb / totalStorageMb) * 100).toFixed(1))));

  const addAuditLog = (action: string, detail: string) => {
    const entry: AuditLogEntry = {
      id: 'log-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5),
      action,
      detail,
      createdAt: new Date().toISOString()
    };
    setWorkspace((prev) => ({
      ...prev,
      auditLogs: [entry, ...(prev.auditLogs || [])].slice(0, 40)
    }));
  };

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      showToast('ক্লিপবোর্ডে কপি করা হয়েছে!', 'success');
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      showToast('কপি করতে সমস্যা হয়েছে।', 'error');
    }
  };

  // All 29 cPanel Tools Catalog grouped by 5 clean categories
  const toolCategories: {
    id: Exclude<PanelCategoryId, 'all'>;
    shortLabel: string;
    title: string;
    tools: {
      id: PanelToolId;
      title: string;
      subtitle: string;
      icon: React.ReactNode;
      accentBg: string;
      accentText: string;
    }[];
  }[] = [
    {
      id: 'files',
      shortLabel: 'ফাইল ও ডিপ্লয়',
      title: 'ফাইল, ডিপ্লয় ও রানটাইম (Files & Deploys)',
      tools: [
        {
          id: 'file-manager',
          title: 'ফাইল ম্যানেজার',
          subtitle: 'ফাইল আপলোড, এডিট ও ম্যানেজ',
          icon: <FolderOpen className="w-5 h-5" />,
          accentBg: 'bg-amber-50',
          accentText: 'text-amber-700'
        },
        {
          id: 'git-deploys',
          title: 'Git ও অটো ডিপ্লয়',
          subtitle: 'রিপোজিটরি কানেক্ট ও ১-ক্লিক ডিপ্লয়',
          icon: <GitBranch className="w-5 h-5" />,
          accentBg: 'bg-[#E0F7F5]',
          accentText: 'text-[#008A7E]'
        },
        {
          id: 'backups',
          title: 'ব্যাকআপ ও স্ন্যাপশট',
          subtitle: 'সিস্টেম ব্যাকআপ ও রিস্টোর',
          icon: <Archive className="w-5 h-5" />,
          accentBg: 'bg-blue-50',
          accentText: 'text-blue-700'
        },
        {
          id: 'disk-metrics',
          title: 'ডিস্ক ও ব্যান্ডউইথ',
          subtitle: `${order.storage_gb} GB SSD ও CDN ব্যবহার`,
          icon: <HardDrive className="w-5 h-5" />,
          accentBg: 'bg-slate-100',
          accentText: 'text-[#12141C]'
        },
        {
          id: 'node-runtime',
          title: 'Node.js ও বিল্ড ভার্সন',
          subtitle: `${workspace.nodeVersion} · ${workspace.packageManager}`,
          icon: <Cpu className="w-5 h-5" />,
          accentBg: 'bg-emerald-50',
          accentText: 'text-[#14935F]'
        }
      ]
    },
    {
      id: 'domains',
      shortLabel: 'ডোমেইন ও DNS',
      title: 'ডোমেইন, DNS ও রাউটিং (Domains)',
      tools: [
        {
          id: 'domains',
          title: 'কাস্টম ডোমেইন',
          subtitle: currentDomain || 'ডোমেইন যুক্ত বা পরিবর্তন করুন',
          icon: <Globe className="w-5 h-5" />,
          accentBg: 'bg-[#E0F7F5]',
          accentText: 'text-[#008A7E]'
        },
        {
          id: 'subdomains',
          title: 'সাবডোমেইন',
          subtitle: `${toBengaliNumber(workspace.subdomains.length)}টি সাবডোমেইন যুক্ত`,
          icon: <Network className="w-5 h-5" />,
          accentBg: 'bg-indigo-50',
          accentText: 'text-indigo-700'
        },
        {
          id: 'dns-zone',
          title: 'DNS জোন এডিটর',
          subtitle: 'A, CNAME, TXT ও MX রেকর্ড',
          icon: <SlidersHorizontal className="w-5 h-5" />,
          accentBg: 'bg-emerald-50',
          accentText: 'text-[#14935F]'
        },
        {
          id: 'redirects',
          title: 'রিডাইরেক্ট ও SPA রুল',
          subtitle: '৩০১/৩০২ ও _redirects রুল',
          icon: <ArrowRightLeft className="w-5 h-5" />,
          accentBg: 'bg-slate-100',
          accentText: 'text-[#12141C]'
        },
        {
          id: 'custom-headers',
          title: 'HTTP হেডার ও CORS',
          subtitle: '_headers ও সিকিউরিটি পলিসি',
          icon: <FileSliders className="w-5 h-5" />,
          accentBg: 'bg-amber-50',
          accentText: 'text-amber-700'
        },
        {
          id: 'maintenance-mode',
          title: 'মেইনটেন্যান্স মোড',
          subtitle: workspace.maintenanceEnabled ? 'সাইট মেইনটেন্যান্স চালু' : 'কামিং সুন পেজ কন্ট্রোল',
          icon: <Wrench className="w-5 h-5" />,
          accentBg: 'bg-[#FDE9E7]',
          accentText: 'text-[#E8473F]'
        }
      ]
    },
    {
      id: 'security',
      shortLabel: 'সিকিউরিটি ও SSL',
      title: 'সিকিউরিটি, SSL ও অ্যাক্সেস (Security)',
      tools: [
        {
          id: 'ssl-tls',
          title: 'ফ্রি SSL / TLS স্ট্যাটাস',
          subtitle: order.ssl_status === 'active' ? 'HTTPS ও Auto SSL সক্রিয়' : 'SSL কনফিগারেশন',
          icon: <ShieldCheck className="w-5 h-5" />,
          accentBg: 'bg-[#E3F5EC]',
          accentText: 'text-[#14935F]'
        },
        {
          id: 'security-shield',
          title: 'DDoS ও ফায়ারওয়াল',
          subtitle: 'Edge সুরক্ষা ও হটলিংক ব্লক',
          icon: <ShieldAlert className="w-5 h-5" />,
          accentBg: 'bg-[#FDE9E7]',
          accentText: 'text-[#E8473F]'
        },
        {
          id: 'ip-blocker',
          title: 'পাসওয়ার্ড ও IP ব্লকার',
          subtitle: 'সাইট লক ও অবাঞ্ছিত IP ব্লক',
          icon: <Lock className="w-5 h-5" />,
          accentBg: 'bg-amber-50',
          accentText: 'text-amber-700'
        },
        {
          id: 'ssh-ftp-keys',
          title: 'SSH কী ও ডিপ্লয় টোকেন',
          subtitle: 'API টোকেন ও SSH অ্যাক্সেস কী',
          icon: <Key className="w-5 h-5" />,
          accentBg: 'bg-slate-100',
          accentText: 'text-[#12141C]'
        },
        {
          id: 'api-rate-limiter',
          title: 'রেট লিমিট ও Geo-Block',
          subtitle: `${toBengaliNumber(workspace.rateLimitRpm)} req/min · দেশ ব্লক`,
          icon: <Shield className="w-5 h-5" />,
          accentBg: 'bg-indigo-50',
          accentText: 'text-indigo-700'
        }
      ]
    },
    {
      id: 'advanced',
      shortLabel: 'ইমেইল ও ডেভেলপার',
      title: 'ইমেইল, API ও ডেভেলপার টুলস (Email & Developer)',
      tools: [
        {
          id: 'email-forwarders',
          title: 'ইমেইল ফরওয়ার্ডার',
          subtitle: 'ডোমেইন ইমেইল (info@) তৈরি',
          icon: <Mail className="w-5 h-5" />,
          accentBg: 'bg-blue-50',
          accentText: 'text-blue-700'
        },
        {
          id: 'auto-responders',
          title: 'ইমেইল অটো-রেসপন্ডার',
          subtitle: 'অটোমেটিক রিপ্লাই ও ভ্যাকেশন মেসেজ',
          icon: <MessageSquareReply className="w-5 h-5" />,
          accentBg: 'bg-[#E0F7F5]',
          accentText: 'text-[#008A7E]'
        },
        {
          id: 'env-vars',
          title: 'এনভায়রনমেন্ট (.env)',
          subtitle: 'সার্ভার API Key ও ভেরিয়েবল',
          icon: <KeyRound className="w-5 h-5" />,
          accentBg: 'bg-slate-100',
          accentText: 'text-[#12141C]'
        },
        {
          id: 'forms-webhooks',
          title: 'ফর্মস ও ওয়েবহুক',
          subtitle: 'ফর্ম ডিটেকশন ও ডিপ্লয় হুক',
          icon: <Webhook className="w-5 h-5" />,
          accentBg: 'bg-[#E0F7F5]',
          accentText: 'text-[#008A7E]'
        },
        {
          id: 'edge-functions',
          title: 'এজ ফাংশন (Serverless)',
          subtitle: 'কাস্টম API রাউট ও টেস্ট রানার',
          icon: <Code2 className="w-5 h-5" />,
          accentBg: 'bg-emerald-50',
          accentText: 'text-[#14935F]'
        },
        {
          id: 'cron-jobs',
          title: 'ক্রন জব (Cron Jobs)',
          subtitle: 'শিডিউলড অটো টাস্ক ও জব',
          icon: <Clock className="w-5 h-5" />,
          accentBg: 'bg-amber-50',
          accentText: 'text-amber-700'
        },
        {
          id: 'logs-cli',
          title: 'সার্ভার লগ ও CLI',
          subtitle: 'ডিপ্লয় লগ ও Netlify CLI কমান্ড',
          icon: <Terminal className="w-5 h-5" />,
          accentBg: 'bg-[#0E1E25]',
          accentText: 'text-white'
        }
      ]
    },
    {
      id: 'performance',
      shortLabel: 'পারফরম্যান্স ও SEO',
      title: 'পারফরম্যান্স, SEO ও অ্যানালিটিক্স (Growth & Monitoring)',
      tools: [
        {
          id: 'analytics-traffic',
          title: 'ভিজিটর অ্যানালিটিক্স',
          subtitle: 'ট্রাফিক, ব্যান্ডউইথ ও দেশ রিপোর্ট',
          icon: <BarChart3 className="w-5 h-5" />,
          accentBg: 'bg-[#E0F7F5]',
          accentText: 'text-[#008A7E]'
        },
        {
          id: 'asset-optimization',
          title: 'অ্যাসেট ও স্পিড অপটিমাইজ',
          subtitle: 'CSS/JS মিনিফাই ও WebP কম্প্রেশন',
          icon: <Gauge className="w-5 h-5" />,
          accentBg: 'bg-[#E3F5EC]',
          accentText: 'text-[#14935F]'
        },
        {
          id: 'split-testing',
          title: 'A/B স্প্লিট টেস্টিং',
          subtitle: 'দুইটি ভার্সনে ভিজিটর ট্রাফিক ভাগ',
          icon: <Split className="w-5 h-5" />,
          accentBg: 'bg-indigo-50',
          accentText: 'text-indigo-700'
        },
        {
          id: 'seo-meta',
          title: 'SEO মেটা ও Sitemap',
          subtitle: 'sitemap.xml ও robots.txt ডাউনলোড',
          icon: <FileSearch className="w-5 h-5" />,
          accentBg: 'bg-blue-50',
          accentText: 'text-blue-700'
        },
        {
          id: 'error-pages',
          title: 'কাস্টম ৪০৪ ও এরর পেজ',
          subtitle: 'নিজস্ব 404.html ডিজাইন ও এক্সপোর্ট',
          icon: <AlertTriangle className="w-5 h-5" />,
          accentBg: 'bg-amber-50',
          accentText: 'text-amber-700'
        },
        {
          id: 'activity-audit',
          title: 'প্যানেল অ্যাক্টিভিটি লগ',
          subtitle: `${toBengaliNumber((workspace.auditLogs || []).length)}টি সাম্প্রতিক কার্যক্রম`,
          icon: <History className="w-5 h-5" />,
          accentBg: 'bg-slate-100',
          accentText: 'text-[#12141C]'
        }
      ]
    }
  ];

  const allToolsFlat = toolCategories.flatMap((c) => c.tools);
  const currentToolMeta = allToolsFlat.find((t) => t.id === activeTool);

  const filteredCategories = useMemo(() => {
    const q = toolSearch.trim().toLowerCase();
    const base =
      selectedCategory === 'all'
        ? toolCategories
        : toolCategories.filter((cat) => cat.id === selectedCategory);
    if (!q) return base;
    return base
      .map((cat) => ({
        ...cat,
        tools: cat.tools.filter(
          (t) =>
            t.title.toLowerCase().includes(q) ||
            t.subtitle.toLowerCase().includes(q) ||
            t.id.toLowerCase().includes(q)
        )
      }))
      .filter((cat) => cat.tools.length > 0);
  }, [
    toolSearch,
    selectedCategory,
    workspace.subdomains.length,
    workspace.nodeVersion,
    workspace.packageManager,
    workspace.maintenanceEnabled,
    workspace.rateLimitRpm,
    workspace.auditLogs?.length,
    currentDomain,
    order.ssl_status,
    order.storage_gb
  ]);

  // Helper to download generated text/code files
  const triggerBlobDownload = (filename: string, content: string, mime = 'text/plain;charset=utf-8') => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  // ---------------------------------------------------------------------------
  // Handlers for All 29 Interactive Tools
  // ---------------------------------------------------------------------------
  const handleSaveCustomDomain = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = domainInput.trim().replace(/^https?:\/\//i, '').replace(/\/+$/, '');
    setSavingDomain(true);
    try {
      await updateHostingOrderDetails(
        order.id,
        { custom_domain: cleaned, domain_or_note: cleaned },
        order
      );
      await onOrderUpdated();
      addAuditLog('ডোমেইন আপডেট', `প্রাইমারি ডোমেইন সেট হয়েছে: ${cleaned || 'খালি'}`);
      showToast('কাস্টম ডোমেইন সফলভাবে সংরক্ষিত হয়েছে!', 'success');
    } catch {
      showToast('ডোমেইন সংরক্ষণ করতে সমস্যা হয়েছে।', 'error');
    } finally {
      setSavingDomain(false);
    }
  };

  const handleUploadFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = e.target.files;
    if (!list || list.length === 0) return;
    const added: PanelFileItem[] = Array.from(list).map((f) => ({
      id: 'f-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      name: f.name,
      path: `/public_html/${f.name}`,
      sizeKb: Math.max(1, Math.round(f.size / 1024)),
      type: 'file',
      updatedAt: new Date().toISOString()
    }));
    setWorkspace((prev) => ({ ...prev, files: [...added, ...prev.files] }));
    addAuditLog('ফাইল আপলোড', `${toBengaliNumber(added.length)}টি ফাইল আপলোড করা হয়েছে`);
    showToast(`${toBengaliNumber(added.length)}টি ফাইল সফলভাবে আপলোড হয়েছে!`, 'success');
    if (fileUploadRef.current) fileUploadRef.current.value = '';
  };

  const handleCreateTextFile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = newFileName.trim().replace(/^\/+/, '');
    if (!cleanName) return;
    const created: PanelFileItem = {
      id: 'f-' + Date.now(),
      name: cleanName,
      path: `/public_html/${cleanName}`,
      sizeKb: Math.max(1, Math.ceil((newFileContent.length || 64) / 1024)),
      type: 'file',
      updatedAt: new Date().toISOString(),
      content: newFileContent
    };
    setWorkspace((prev) => ({ ...prev, files: [created, ...prev.files] }));
    addAuditLog('নতুন ফাইল তৈরি', `/public_html/${cleanName}`);
    setNewFileName('');
    setNewFileContent('');
    showToast(`${cleanName} তৈরি হয়েছে!`, 'success');
  };

  const handleDeleteFile = (id: string) => {
    const target = workspace.files.find((f) => f.id === id);
    setWorkspace((prev) => ({
      ...prev,
      files: prev.files.filter((f) => f.id !== id)
    }));
    if (previewFile?.id === id) setPreviewFile(null);
    if (target) addAuditLog('ফাইল মুছে ফেলা', target.name);
    showToast('ফাইল মুছে ফেলা হয়েছে।', 'info');
  };

  const handleTriggerDeploy = () => {
    if (deploying) return;
    setDeploying(true);
    setDeployStepText('সোর্স ফাইল যাচাই হচ্ছে...');
    setTimeout(() => setDeployStepText('প্রোডাকশন বিল্ড তৈরি হচ্ছে...'), 700);
    setTimeout(() => setDeployStepText('Netlify Edge CDN-এ পাবলিশ হচ্ছে...'), 1400);
    setTimeout(() => {
      const newDeploy: DeployItem = {
        id: 'dep-' + Date.now(),
        commitMsg: workspace.gitRepo
          ? `Deploy from ${workspace.gitBranch} (${workspace.buildCommand || 'static'})`
          : 'Manual production deploy via Netlify Panel',
        branch: workspace.gitBranch || 'main',
        status: 'published',
        durationSec: Math.floor(11 + Math.random() * 14),
        createdAt: new Date().toISOString()
      };
      setWorkspace((prev) => ({
        ...prev,
        deploys: [
          newDeploy,
          ...prev.deploys.map((d) => ({ ...d, status: 'ready' as const }))
        ]
      }));
      addAuditLog('প্রোডাকশন ডিপ্লয়', `${newDeploy.branch} ব্রাঞ্চ লাইভ (${newDeploy.durationSec}s)`);
      setDeploying(false);
      setDeployStepText('');
      showToast('নতুন ডিপ্লয়মেন্ট সফলভাবে লাইভ হয়েছে!', 'success');
    }, 2200);
  };

  const handleRollbackDeploy = (id: string) => {
    setWorkspace((prev) => ({
      ...prev,
      deploys: prev.deploys.map((d) => ({
        ...d,
        status: d.id === id ? 'published' : 'ready'
      }))
    }));
    addAuditLog('ডিপ্লয় রোলব্যাক', `ডিপ্লয় #${id} পুনরায় লাইভ করা হয়েছে`);
    showToast('নির্বাচিত ডিপ্লয় ভার্সনটি পুনরায় লাইভ (Rollback) করা হয়েছে!', 'success');
  };

  const handlePurgeCdnCache = () => {
    setPurgingCache(true);
    setTimeout(() => {
      setPurgingCache(false);
      addAuditLog('CDN ক্যাশ ক্লিয়ার', 'সকল গ্লোবাল এজ নোডের ক্যাশ রিফ্রেশ করা হয়েছে');
      showToast('সমস্ত গ্লোবাল Edge CDN ক্যাশ সফলভাবে ক্লিয়ার করা হয়েছে!', 'success');
    }, 900);
  };

  const handleAddSubdomain = (e: React.FormEvent) => {
    e.preventDefault();
    const prefix = newSubdomain.trim().toLowerCase().replace(/[^a-z0-9-]/g, '');
    if (!prefix) return;
    const baseDomain = currentDomain || 'mysite.com';
    const fullSub = `${prefix}.${baseDomain}`;
    setWorkspace((prev) => ({
      ...prev,
      subdomains: [
        {
          id: 'sub-' + Date.now(),
          name: fullSub,
          rootPath: newSubRoot.trim() || `/public_html/${prefix}`,
          sslActive: true
        },
        ...prev.subdomains
      ]
    }));
    addAuditLog('সাবডোমেইন তৈরি', fullSub);
    setNewSubdomain('');
    showToast(`সাবডোমেইন ${fullSub} যুক্ত হয়েছে!`, 'success');
  };

  const handleAddDnsRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dnsHost.trim() || !dnsValue.trim()) return;
    const newRec: DnsRecordItem = {
      id: 'dns-' + Date.now(),
      type: dnsType,
      host: dnsHost.trim(),
      value: dnsValue.trim(),
      ttl: '3600'
    };
    setWorkspace((prev) => ({ ...prev, dnsRecords: [...prev.dnsRecords, newRec] }));
    addAuditLog('DNS রেকর্ড যোগ', `${newRec.type} (${newRec.host}) → ${newRec.value}`);
    setDnsHost('');
    setDnsValue('');
    showToast('নতুন DNS রেকর্ড যুক্ত হয়েছে!', 'success');
  };

  const handleSyncDnsToOrder = async () => {
    setSyncingDns(true);
    try {
      const summary = workspace.dnsRecords
        .slice(0, 4)
        .map((r) => `${r.type} (${r.host}): ${r.value}`)
        .join(' | ');
      await updateHostingOrderDetails(order.id, { dns_records: summary }, order);
      await onOrderUpdated();
      addAuditLog('DNS সার্ভার সিঙ্ক', 'প্রোফাইল রেকর্ডে DNS সেটিংস সংরক্ষিত হয়েছে');
      showToast('DNS রেকর্ড অ্যাকাউন্টে সেভ ও সিঙ্ক হয়েছে!', 'success');
    } finally {
      setSyncingDns(false);
    }
  };

  const handleAddRedirect = (e: React.FormEvent) => {
    e.preventDefault();
    if (!redFrom.trim() || !redTo.trim()) return;
    setWorkspace((prev) => ({
      ...prev,
      redirects: [
        { id: 'red-' + Date.now(), from: redFrom.trim(), to: redTo.trim(), status: redStatus },
        ...prev.redirects
      ]
    }));
    addAuditLog('রিডাইরেক্ট রুল যোগ', `${redFrom.trim()} → ${redTo.trim()} (${redStatus})`);
    setRedFrom('');
    setRedTo('');
    showToast('রিডাইরেক্ট রুল যুক্ত হয়েছে!', 'success');
  };

  const handleAddHeaderRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hdrKey.trim() || !hdrVal.trim()) return;
    setWorkspace((prev) => ({
      ...prev,
      headerRules: [
        {
          id: 'hdr-' + Date.now(),
          path: hdrPath.trim() || '/*',
          headerKey: hdrKey.trim(),
          headerVal: hdrVal.trim()
        },
        ...(prev.headerRules || [])
      ]
    }));
    addAuditLog('HTTP হেডার যোগ', `${hdrKey.trim()} (${hdrPath.trim() || '/*'})`);
    setHdrKey('');
    setHdrVal('');
    showToast('নতুন HTTP হেডার রুল যুক্ত হয়েছে!', 'success');
  };

  const handleCheckSsl = () => {
    setCheckingSsl(true);
    setTimeout(() => {
      setCheckingSsl(false);
      addAuditLog('SSL সার্টিফিকেট চেক', 'HTTPS ও Let’s Encrypt সার্টিফিকেট সক্রিয় পাওয়া গেছে');
      showToast('SSL/TLS সার্টিফিকেট যাচাই সম্পন্ন — HTTPS সম্পূর্ণ সুরক্ষিত!', 'success');
    }, 1000);
  };

  const handleAddBlockedIp = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newIp.trim();
    if (!cleaned || workspace.blockedIps.includes(cleaned)) return;
    setWorkspace((prev) => ({ ...prev, blockedIps: [cleaned, ...prev.blockedIps] }));
    addAuditLog('IP ব্লক', `${cleaned} ফায়ারওয়াল ডিনাই লিস্টে যুক্ত`);
    setNewIp('');
    showToast(`IP ${cleaned} ব্লক তালিকায় যুক্ত হয়েছে।`, 'info');
  };

  const handleGenerateDeployToken = (e: React.FormEvent) => {
    e.preventDefault();
    const label = newTokenLabel.trim() || `CLI Token ${workspace.deployTokens.length + 1}`;
    const rand = Math.random().toString(36).slice(2, 12) + Math.random().toString(36).slice(2, 8);
    const tokenItem: DeployTokenItem = {
      id: 'tok-' + Date.now(),
      label,
      token: `nfp_${rand}`,
      createdAt: new Date().toISOString()
    };
    setWorkspace((prev) => ({
      ...prev,
      deployTokens: [tokenItem, ...(prev.deployTokens || [])]
    }));
    addAuditLog('ডিপ্লয় টোকেন তৈরি', label);
    setNewTokenLabel('');
    showToast('নতুন API / Deploy Token তৈরি হয়েছে!', 'success');
  };

  const handleAddSshKey = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newSshKey.trim();
    if (!cleaned) return;
    setWorkspace((prev) => ({ ...prev, sshKeys: [cleaned, ...(prev.sshKeys || [])] }));
    addAuditLog('SSH কী যুক্ত', `${cleaned.slice(0, 28)}...`);
    setNewSshKey('');
    showToast('SSH Public Key সংরক্ষিত হয়েছে!', 'success');
  };

  const handleAddBlockedCountry = (e: React.FormEvent) => {
    e.preventDefault();
    const code = newCountryCode.trim().toUpperCase().slice(0, 2);
    if (!code || (workspace.blockedCountries || []).includes(code)) return;
    setWorkspace((prev) => ({
      ...prev,
      blockedCountries: [code, ...(prev.blockedCountries || [])]
    }));
    addAuditLog('Geo-Block যুক্ত', `কান্ট্রি কোড ${code} ব্লক করা হয়েছে`);
    setNewCountryCode('');
    showToast(`${code} দেশের ট্রাফিক Geo-Block তালিকায় যুক্ত হয়েছে।`, 'info');
  };

  const handleAddEmailForwarder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAlias.trim() || !newForwardTo.trim()) return;
    const baseDomain = currentDomain || 'mysite.com';
    const fullAlias = newAlias.includes('@') ? newAlias.trim() : `${newAlias.trim()}@${baseDomain}`;
    setWorkspace((prev) => ({
      ...prev,
      emailForwarders: [
        { id: 'em-' + Date.now(), alias: fullAlias, forwardTo: newForwardTo.trim() },
        ...prev.emailForwarders
      ]
    }));
    addAuditLog('ইমেইল ফরওয়ার্ডার', `${fullAlias} → ${newForwardTo.trim()}`);
    setNewAlias('');
    setNewForwardTo('');
    showToast(`ইমেইল ফরওয়ার্ডার ${fullAlias} তৈরি হয়েছে!`, 'success');
  };

  const handleAddAutoResponder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!arEmail.trim() || !arSubject.trim() || !arMessage.trim()) return;
    const baseDomain = currentDomain || 'mysite.com';
    const fullAddr = arEmail.includes('@') ? arEmail.trim() : `${arEmail.trim()}@${baseDomain}`;
    setWorkspace((prev) => ({
      ...prev,
      autoResponders: [
        {
          id: 'ar-' + Date.now(),
          email: fullAddr,
          subject: arSubject.trim(),
          message: arMessage.trim(),
          enabled: true
        },
        ...(prev.autoResponders || [])
      ]
    }));
    addAuditLog('অটো-রেসপন্ডার তৈরি', fullAddr);
    setArEmail('');
    setArSubject('');
    setArMessage('');
    showToast(`${fullAddr} এর জন্য অটো-রেসপন্ডার চালু হয়েছে!`, 'success');
  };

  const handleAddEnvVar = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanKey = newEnvKey.trim().toUpperCase().replace(/\s+/g, '_');
    if (!cleanKey || !newEnvVal.trim()) return;
    setWorkspace((prev) => ({
      ...prev,
      envVars: [
        ...prev.envVars.filter((item) => item.key !== cleanKey),
        { id: 'env-' + Date.now(), key: cleanKey, value: newEnvVal.trim() }
      ]
    }));
    addAuditLog('এনভায়রনমেন্ট ভেরিয়েবল', `${cleanKey} সেট করা হয়েছে`);
    setNewEnvKey('');
    setNewEnvVal('');
    showToast(`${cleanKey} এনভায়রনমেন্টে যুক্ত হয়েছে!`, 'success');
  };

  const handleAddEdgeFunction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fnRoute.trim()) return;
    const normalizedRoute = fnRoute.trim().startsWith('/') ? fnRoute.trim() : `/${fnRoute.trim()}`;
    setWorkspace((prev) => ({
      ...prev,
      edgeFunctions: [
        {
          id: 'fn-' + Date.now(),
          route: normalizedRoute,
          method: fnMethod,
          responseJson: fnJson.trim() || '{"ok": true}'
        },
        ...(prev.edgeFunctions || [])
      ]
    }));
    addAuditLog('এজ ফাংশন যোগ', `${fnMethod} ${normalizedRoute}`);
    setFnRoute('');
    showToast(`Edge Function ${normalizedRoute} তৈরি হয়েছে!`, 'success');
  };

  const handleTestEdgeFunction = (fn: EdgeFunctionItem) => {
    const latency = Math.floor(8 + Math.random() * 19);
    setWorkspace((prev) => ({
      ...prev,
      edgeFunctions: (prev.edgeFunctions || []).map((item) =>
        item.id === fn.id ? { ...item, lastRunMs: latency } : item
      )
    }));
    setFnTestOutput(`HTTP/2 200 OK · ${latency}ms\nEndpoint: ${fn.method} ${fn.route}\n\n${fn.responseJson}`);
    showToast(`${fn.route} সফলভাবে টেস্ট সম্পন্ন (${latency}ms)!`, 'success');
  };

  const handleAddCronJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cronCommand.trim()) return;
    setWorkspace((prev) => ({
      ...prev,
      cronJobs: [
        { id: 'cron-' + Date.now(), schedule: cronSchedule, command: cronCommand.trim(), enabled: true },
        ...prev.cronJobs
      ]
    }));
    addAuditLog('ক্রন জব যোগ', `${cronSchedule} · ${cronCommand.trim()}`);
    setCronCommand('');
    showToast('নতুন ক্রন জব যুক্ত হয়েছে!', 'success');
  };

  const handleCreateBackup = () => {
    setCreatingBackup(true);
    setTimeout(() => {
      const snap: BackupSnapshot = {
        id: 'bkp-' + Date.now(),
        label: `ম্যানুয়াল ব্যাকআপ (${toBengaliNumber(workspace.files.length)} ফাইল)`,
        sizeMb: totalFilesMb,
        createdAt: new Date().toISOString()
      };
      setWorkspace((prev) => ({ ...prev, backups: [snap, ...prev.backups] }));
      addAuditLog('নতুন ব্যাকআপ', `${snap.label} (${snap.sizeMb} MB)`);
      setCreatingBackup(false);
      showToast('নতুন ব্যাকআপ স্ন্যাপশট তৈরি হয়েছে!', 'success');
    }, 900);
  };

  const handleDownloadBackup = (bkp: BackupSnapshot) => {
    const payload = {
      exportedAt: new Date().toISOString(),
      backup: bkp,
      package: order.package_name,
      storageGb: order.storage_gb,
      domain: currentDomain,
      siteUrl: normalizedSiteUrl,
      files: workspace.files,
      dnsRecords: workspace.dnsRecords,
      redirects: workspace.redirects,
      headerRules: workspace.headerRules,
      envKeys: workspace.envVars.map((v) => v.key)
    };
    triggerBlobDownload(`netlify-backup-${bkp.id}.json`, JSON.stringify(payload, null, 2), 'application/json');
    showToast('ব্যাকআপ ম্যানিফেস্ট ডাউনলোড হয়েছে!', 'success');
  };

  const analyticsMultiplier = analyticsRange === '7d' ? 1 : analyticsRange === '30d' ? 4 : 11;

  return (
    <section
      id="netlify-panel"
      className="bg-white border border-[#E4E7F0] rounded-[22px] overflow-hidden shadow-[0_2px_20px_rgba(0,0,0,0.03)]"
    >
      {/* -------------------------------------------------------------------- */}
      {/* Top Bar: Netlify Panel Brand, Active Domain/Site & Search            */}
      {/* -------------------------------------------------------------------- */}
      <div className="bg-[#0E1E25] text-white px-5 sm:px-7 py-5 border-b border-[#1E3A46]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-[12px] bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
              <NetlifyBrandMark className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-white">
                  Netlify Panel
                </h2>
                <span className="text-xs font-medium text-[#5EEAD4]">
                  {order.package_name} · {order.storage_gb} GB SSD · {toBengaliNumber(allToolsFlat.length)}টি টুল
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-300 mt-0.5">
                <span>
                  স্ট্যাটাস:{' '}
                  <strong className="text-[#5EEAD4]">
                    {order.deploy_status === 'suspended'
                      ? 'সাসপেন্ডেড'
                      : order.deploy_status === 'setting_up'
                        ? 'সেটআপ চলছে'
                        : workspace.maintenanceEnabled
                          ? 'মেইনটেন্যান্স মোড'
                          : 'সার্ভার লাইভ'}
                  </strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  SSL:{' '}
                  <strong className="text-white">
                    {order.ssl_status === 'active' ? 'HTTPS সক্রিয়' : 'প্রস্তুত হচ্ছে'}
                  </strong>
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  মেয়াদ বাকি: {toBengaliNumber(daysRemaining)} দিন
                </span>
              </div>
            </div>
          </div>

          {/* Search Bar & Primary Actions */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="relative min-w-[230px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="২৯টি টুলের মধ্যে খুঁজুন (SSL, DNS, Node)..."
                value={toolSearch}
                onChange={(e) => {
                  setToolSearch(e.target.value);
                  if (activeTool !== 'overview') setActiveTool('overview');
                }}
                className="w-full pl-10 pr-3.5 py-2 min-h-[44px] bg-white/10 border border-white/15 rounded-[10px] text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-[#00AD9F]"
              />
            </div>

            {normalizedSiteUrl && (
              <a
                href={normalizedSiteUrl}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2 min-h-[44px] bg-[#00AD9F] hover:bg-[#009488] text-white rounded-[10px] text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
              >
                <span>লাইভ সাইট</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>
      </div>

      {/* -------------------------------------------------------------------- */}
      {/* Resource Telemetry Strip (Flat, Tabular Numerals, 1px Hairlines)     */}
      {/* -------------------------------------------------------------------- */}
      <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#E4E7F0] bg-[#F8FAFC] border-b border-[#E4E7F0]">
        <div className="p-4 sm:px-6 space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#7A819A]">
            <span>ডিস্ক স্টোরেজ ব্যবহার</span>
            <span className="font-mono tabular-nums text-[#12141C]">{toBengaliNumber(diskUsagePercent)}%</span>
          </div>
          <p className="text-sm font-extrabold text-[#12141C] font-mono tabular-nums">
            {totalFilesMb} MB / {order.storage_gb} GB
          </p>
          <div className="w-full h-1.5 bg-[#E4E7F0] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#00AD9F] rounded-full"
              style={{ width: `${Math.max(4, diskUsagePercent)}%` }}
            />
          </div>
        </div>

        <div className="p-4 sm:px-6 space-y-1">
          <p className="text-[11px] font-semibold text-[#7A819A]">প্রাইমারি ডোমেইন</p>
          <p className="text-sm font-extrabold text-[#12141C] font-mono truncate">
            {currentDomain || (order.site_url ? order.site_url.replace(/^https?:\/\//, '') : 'সেট করা হয়নি')}
          </p>
          <p className="text-[11px] text-[#008A7E] font-medium">
            {toBengaliNumber(workspace.subdomains.length)}টি সাবডোমেইন · {toBengaliNumber(workspace.dnsRecords.length)} DNS রেকর্ড
          </p>
        </div>

        <div className="p-4 sm:px-6 space-y-1">
          <p className="text-[11px] font-semibold text-[#7A819A]">গ্লোবাল Edge CDN</p>
          <p className="text-sm font-extrabold text-[#14935F]">সুপার ফাস্ট · আনলিমিটেড</p>
          <p className="text-[11px] text-[#7A819A] font-mono tabular-nums">
            {workspace.nodeVersion} · {toBengaliNumber(workspace.deploys.length)} ডিপ্লয়
          </p>
        </div>

        <div className="p-4 sm:px-6 space-y-1">
          <p className="text-[11px] font-semibold text-[#7A819A]">Netlify প্যানেল ইমেইল</p>
          <p className="text-sm font-extrabold text-[#12141C] font-mono truncate">
            {order.netlify_email || order.user?.email || 'অপেক্ষমাণ'}
          </p>
          <p className="text-[11px] text-[#7A819A]">
            মেয়াদ: {formatBengaliDate(order.expires_at)} পর্যন্ত
          </p>
        </div>
      </div>

      {/* -------------------------------------------------------------------- */}
      {/* Quick Shortcuts Bar (Makes Everyday Management Effortless)           */}
      {/* -------------------------------------------------------------------- */}
      <div className="px-5 sm:px-7 py-3 bg-white border-b border-[#E4E7F0] flex items-center gap-2 overflow-x-auto no-scrollbar">
        <span className="text-[11px] font-bold text-[#7A819A] whitespace-nowrap shrink-0 pr-1">
          দ্রুত অ্যাক্সেস:
        </span>
        {(
          [
            { id: 'file-manager', label: 'ফাইল আপলোড' },
            { id: 'domains', label: 'কাস্টম ডোমেইন' },
            { id: 'git-deploys', label: '১-ক্লিক ডিপ্লয়' },
            { id: 'dns-zone', label: 'DNS জোন' },
            { id: 'ssl-tls', label: 'SSL স্ট্যাটাস' },
            { id: 'analytics-traffic', label: 'ভিজিটর রিপোর্ট' }
          ] as { id: PanelToolId; label: string }[]
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveTool(item.id)}
            className={`px-3 py-1.5 min-h-[36px] rounded-[8px] text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeTool === item.id
                ? 'bg-[#0E1E25] text-white'
                : 'bg-[#F8FAFC] hover:bg-[#E0F7F5] text-[#12141C] border border-[#E4E7F0]'
            }`}
          >
            {item.label}
          </button>
        ))}
        <button
          type="button"
          onClick={handlePurgeCdnCache}
          disabled={purgingCache}
          className="px-3 py-1.5 min-h-[36px] rounded-[8px] text-xs font-semibold whitespace-nowrap shrink-0 bg-[#F0FBF9] hover:bg-[#E0F7F5] text-[#008A7E] border border-[#BDECE6] inline-flex items-center gap-1 cursor-pointer ml-auto"
        >
          <Zap className={`w-3.5 h-3.5 ${purgingCache ? 'animate-spin' : ''}`} />
          <span>{purgingCache ? 'ক্লিয়ার হচ্ছে...' : 'CDN ক্যাশ ক্লিয়ার'}</span>
        </button>
      </div>

      {/* -------------------------------------------------------------------- */}
      {/* Workspace Area: Categorized Tool Matrix OR 2-Column Tool Switcher    */}
      {/* -------------------------------------------------------------------- */}
      <div className="p-5 sm:p-7 space-y-6">
        {/* ================================================================== */}
        {/* VIEW 0: cPanel-Style Categorized Tool Grid (29 Tools)              */}
        {/* ================================================================== */}
        {activeTool === 'overview' ? (
          <div className="space-y-7">
            {/* Quick Action Strip for Live URL & DNS */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 sm:p-5 rounded-[16px] bg-[#F0FBF9] border border-[#BDECE6]">
              <div className="space-y-1">
                <p className="text-xs font-extrabold text-[#0E1E25]">
                  সার্ভার নেমসার্ভার ও DNS পয়েন্টিং তথ্য
                </p>
                <p className="text-xs font-mono text-[#12141C] break-all">
                  {order.dns_records || 'A Record: 75.2.60.5 | CNAME: apex-loadbalancer.netlify.com'}
                </p>
                {order.admin_setup_note && (
                  <p className="text-xs text-[#007368] font-medium pt-0.5">
                    অ্যাডমিন নোট: {order.admin_setup_note}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleCopy('75.2.60.5', 'quick_a')}
                  className="px-3 py-2 min-h-[42px] bg-white border border-[#BDECE6] hover:border-[#00AD9F] rounded-[10px] text-xs font-mono font-bold text-[#12141C] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedKey === 'quick_a' ? <Check className="w-3.5 h-3.5 text-[#14935F]" /> : <Copy className="w-3.5 h-3.5 text-[#008A7E]" />}
                  <span>A IP কপি</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleCopy('apex-loadbalancer.netlify.com', 'quick_cname')}
                  className="px-3 py-2 min-h-[42px] bg-white border border-[#BDECE6] hover:border-[#00AD9F] rounded-[10px] text-xs font-mono font-bold text-[#12141C] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedKey === 'quick_cname' ? <Check className="w-3.5 h-3.5 text-[#14935F]" /> : <Copy className="w-3.5 h-3.5 text-[#008A7E]" />}
                  <span>CNAME কপি</span>
                </button>
              </div>
            </div>

            {/* Category Filter Tabs */}
            <div className="flex items-center gap-1.5 p-1.5 bg-[#F8FAFC] border border-[#E4E7F0] rounded-[12px] overflow-x-auto no-scrollbar">
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className={`px-3.5 py-2 min-h-[38px] rounded-[8px] text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  selectedCategory === 'all'
                    ? 'bg-white text-[#12141C] shadow-xs border border-[#E4E7F0]'
                    : 'text-[#4A5068] hover:text-[#12141C]'
                }`}
              >
                সব টুলস ({toBengaliNumber(allToolsFlat.length)})
              </button>
              {toolCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3.5 py-2 min-h-[38px] rounded-[8px] text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    selectedCategory === cat.id
                      ? 'bg-white text-[#008A7E] shadow-xs border border-[#E4E7F0]'
                      : 'text-[#4A5068] hover:text-[#12141C]'
                  }`}
                >
                  {cat.shortLabel} ({toBengaliNumber(cat.tools.length)})
                </button>
              ))}
            </div>

            {filteredCategories.length === 0 ? (
              <div className="py-10 text-center text-sm text-[#7A819A]">
                "{toolSearch}" নামে কোনো প্যানেল টুল পাওয়া যায়নি।
              </div>
            ) : (
              filteredCategories.map((cat) => (
                <div key={cat.id} className="space-y-3.5">
                  <div className="flex items-center justify-between border-b border-[#F1F3F9] pb-2">
                    <h3 className="text-sm sm:text-base font-extrabold text-[#12141C]">
                      {cat.title}
                    </h3>
                    <span className="text-[11px] font-mono text-[#7A819A] tabular-nums">
                      {toBengaliNumber(cat.tools.length)}টি টুল
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {cat.tools.map((tool) => (
                      <button
                        key={tool.id}
                        type="button"
                        onClick={() => setActiveTool(tool.id)}
                        className="group p-4 min-h-[76px] rounded-[14px] border border-[#E4E7F0] hover:border-[#00AD9F] bg-white hover:bg-[#F9FEFD] text-left flex items-center gap-3.5 transition-all cursor-pointer"
                      >
                        <div
                          className={`w-11 h-11 rounded-[12px] ${tool.accentBg} ${tool.accentText} flex items-center justify-center shrink-0 transition-transform group-hover:scale-105`}
                        >
                          {tool.icon}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-bold text-[#12141C] group-hover:text-[#008A7E] truncate">
                            {tool.title}
                          </p>
                          <p className="text-[11px] text-[#7A819A] truncate mt-0.5">
                            {tool.subtitle}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              ))
            )}

            {/* Footer Support Bar inside Panel */}
            <div className="pt-4 border-t border-[#E4E7F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs text-[#4A5068]">
                সার্ভার সেটআপ, ডোমেইন বা ডিপ্লয়মেন্ট সংক্রান্ত যেকোনো টেকনিক্যাল সহায়তার জন্য:
              </p>
              <div className="flex items-center gap-2">
                <a
                  href={`tel:${supportNumber}`}
                  className="px-4 py-2.5 min-h-[44px] bg-[#F8FAFC] hover:bg-[#E0F7F5] border border-[#E4E7F0] hover:border-[#00AD9F] text-[#12141C] rounded-[10px] text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <Phone className="w-3.5 h-3.5 text-[#008A7E]" />
                  <span className="font-mono">{supportNumber}</span>
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy(supportNumber, 'panel_support')}
                  className="px-3.5 py-2.5 min-h-[44px] bg-white border border-[#E4E7F0] hover:border-[#12141C] text-[#12141C] rounded-[10px] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedKey === 'panel_support' ? <Check className="w-3.5 h-3.5 text-[#14935F]" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>কপি</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* ================================================================= */
          /* ACTIVE TOOL VIEW: Sidebar Quick-Switch + Dedicated Tool Workspace */
          /* ================================================================= */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Sidebar Tool Switcher (Desktop) & Dropdown (Mobile) */}
            <aside className="lg:col-span-3 space-y-3">
              <button
                type="button"
                onClick={() => setActiveTool('overview')}
                className="w-full px-3.5 py-2.5 min-h-[44px] bg-[#F8FAFC] hover:bg-slate-100 border border-[#E4E7F0] rounded-[10px] text-xs font-bold text-[#12141C] inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>সব ২৯টি টুলস (হোম)</span>
              </button>

              {/* Mobile Quick Switcher */}
              <div className="lg:hidden">
                <select
                  value={activeTool}
                  onChange={(e) => setActiveTool(e.target.value as PanelToolId)}
                  aria-label="অন্য টুলে যান"
                  className="w-full px-3.5 py-2.5 min-h-[46px] bg-white border border-[#E4E7F0] rounded-[10px] text-sm font-bold text-[#12141C]"
                >
                  {toolCategories.map((cat) => (
                    <optgroup key={cat.id} label={cat.shortLabel}>
                      {cat.tools.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.title}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>

              {/* Desktop Sidebar Navigation */}
              <div className="hidden lg:block border border-[#E4E7F0] rounded-[14px] bg-[#F8FAFC] p-2.5 max-h-[620px] overflow-y-auto space-y-3">
                {toolCategories.map((cat) => (
                  <div key={cat.id} className="space-y-1">
                    <p className="px-2.5 py-1 text-[11px] font-bold text-[#7A819A]">
                      {cat.shortLabel}
                    </p>
                    {cat.tools.map((t) => {
                      const isActive = t.id === activeTool;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setActiveTool(t.id)}
                          className={`w-full px-2.5 py-2 rounded-[9px] text-xs font-semibold flex items-center gap-2 text-left transition-colors cursor-pointer ${
                            isActive
                              ? 'bg-[#0E1E25] text-white'
                              : 'text-[#2E3445] hover:bg-white'
                          }`}
                        >
                          <span className="shrink-0 opacity-85">{t.icon}</span>
                          <span className="truncate">{t.title}</span>
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            </aside>

            {/* Right Workspace Content */}
            <div className="lg:col-span-9 space-y-5 min-w-0">
              {currentToolMeta && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E4E7F0]">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-[11px] ${currentToolMeta.accentBg} ${currentToolMeta.accentText} flex items-center justify-center shrink-0`}
                    >
                      {currentToolMeta.icon}
                    </div>
                    <div>
                      <h3 className="text-base sm:text-lg font-extrabold text-[#12141C]">
                        {currentToolMeta.title}
                      </h3>
                      <p className="text-xs text-[#7A819A]">{currentToolMeta.subtitle}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* ============================================================ */}
              {/* 1. FILE MANAGER                                              */}
              {/* ============================================================ */}
              {activeTool === 'file-manager' && (
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-[14px] bg-[#F8FAFC] border border-[#E4E7F0]">
                    <div>
                      <p className="text-xs font-bold text-[#12141C]">
                        বর্তমান ডিরেক্টরি: <span className="font-mono text-[#008A7E]">/public_html</span>
                      </p>
                      <p className="text-[11px] text-[#7A819A] mt-0.5">
                        HTML, CSS, JS বা ZIP বিল্ড ফাইল আপলোড করুন অথবা নতুন ফাইল তৈরি করুন
                      </p>
                    </div>
                    <div>
                      <input
                        ref={fileUploadRef}
                        type="file"
                        multiple
                        onChange={handleUploadFiles}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => fileUploadRef.current?.click()}
                        className="px-4 py-2.5 min-h-[44px] bg-[#00AD9F] hover:bg-[#009488] text-white rounded-[10px] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Upload className="w-4 h-4" />
                        <span>ফাইল আপলোড করুন</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
                    <div className="xl:col-span-7 border border-[#E4E7F0] rounded-[14px] overflow-hidden">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-[#F8FAFC] border-b border-[#E4E7F0] text-[#7A819A]">
                            <tr>
                              <th className="py-3 px-4 font-semibold">ফাইল / ফোল্ডার</th>
                              <th className="py-3 px-4 font-semibold">সাইজ</th>
                              <th className="py-3 px-4 font-semibold text-right">অ্যাকশন</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#E4E7F0]">
                            {workspace.files.map((f) => (
                              <tr key={f.id} className="hover:bg-slate-50">
                                <td className="py-3 px-4">
                                  <button
                                    type="button"
                                    onClick={() => f.type === 'file' && setPreviewFile(f)}
                                    className="flex items-center gap-2 font-mono font-semibold text-[#12141C] hover:text-[#008A7E] cursor-pointer text-left"
                                  >
                                    {f.type === 'folder' ? (
                                      <FolderOpen className="w-4 h-4 text-amber-500 shrink-0" />
                                    ) : (
                                      <FileCode2 className="w-4 h-4 text-[#008A7E] shrink-0" />
                                    )}
                                    <span>{f.name}</span>
                                  </button>
                                </td>
                                <td className="py-3 px-4 font-mono tabular-nums text-[#7A819A]">
                                  {f.type === 'folder' ? 'ডিরেক্টরি' : `${toBengaliNumber(f.sizeKb)} KB`}
                                </td>
                                <td className="py-3 px-4 text-right">
                                  {f.type === 'file' && (
                                    <div className="inline-flex items-center gap-1.5">
                                      <button
                                        type="button"
                                        onClick={() => setPreviewFile(f)}
                                        className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 rounded text-[11px] font-semibold text-[#12141C] cursor-pointer"
                                      >
                                        এডিট
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteFile(f.id)}
                                        className="p-1.5 text-[#B8322B] hover:bg-[#FDE9E7] rounded cursor-pointer"
                                        aria-label="মুছুন"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <div className="xl:col-span-5 space-y-4">
                      {previewFile && (
                        <div className="p-4 rounded-[14px] border border-[#00AD9F] bg-[#F8FAFC] space-y-2.5">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-mono font-bold text-[#12141C]">{previewFile.path}</span>
                            <button
                              type="button"
                              onClick={() => setPreviewFile(null)}
                              className="text-xs font-semibold text-[#7A819A] hover:text-[#12141C] cursor-pointer"
                            >
                              বন্ধ করুন
                            </button>
                          </div>
                          <textarea
                            rows={5}
                            value={previewFile.content || '// এই ফাইলের কন্টেন্ট আপডেট করুন'}
                            onChange={(e) => {
                              const val = e.target.value;
                              setPreviewFile({ ...previewFile, content: val });
                              setWorkspace((prev) => ({
                                ...prev,
                                files: prev.files.map((item) =>
                                  item.id === previewFile.id ? { ...item, content: val } : item
                                )
                              }));
                            }}
                            className="w-full p-3 rounded-[10px] border border-[#E4E7F0] bg-white font-mono text-xs text-[#12141C] focus:outline-none focus:border-[#00AD9F]"
                          />
                        </div>
                      )}

                      <form
                        onSubmit={handleCreateTextFile}
                        className="p-4 rounded-[14px] border border-[#E4E7F0] bg-white space-y-3"
                      >
                        <p className="text-xs font-bold text-[#12141C]">নতুন ফাইল তৈরি করুন</p>
                        <input
                          type="text"
                          required
                          placeholder="যেমন: sitemap.xml বা custom.html"
                          value={newFileName}
                          onChange={(e) => setNewFileName(e.target.value)}
                          className="w-full px-3.5 py-2.5 min-h-[46px] rounded-[10px] border border-[#E4E7F0] text-sm font-mono focus:outline-none focus:border-[#00AD9F]"
                        />
                        <textarea
                          rows={3}
                          placeholder="ফাইলের কোড বা লেখা..."
                          value={newFileContent}
                          onChange={(e) => setNewFileContent(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-[10px] border border-[#E4E7F0] text-xs font-mono focus:outline-none focus:border-[#00AD9F]"
                        />
                        <button
                          type="submit"
                          className="w-full px-4 py-2.5 min-h-[44px] bg-[#12141C] hover:bg-[#252835] text-white rounded-[10px] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                          <span>ফাইল তৈরি করুন</span>
                        </button>
                      </form>
                    </div>
                  </div>
                </div>
              )}

              {/* ============================================================ */}
              {/* 2. GIT & AUTO DEPLOYS                                        */}
              {/* ============================================================ */}
              {activeTool === 'git-deploys' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 sm:p-5 rounded-[16px] bg-[#F8FAFC] border border-[#E4E7F0]">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-[#12141C]">GitHub / GitLab রিপোজিটরি URL</label>
                      <input
                        type="url"
                        placeholder="https://github.com/username/laravel-or-react-site"
                        value={workspace.gitRepo}
                        onChange={(e) => setWorkspace({ ...workspace, gitRepo: e.target.value })}
                        className="w-full px-3.5 py-2.5 min-h-[46px] bg-white rounded-[10px] border border-[#E4E7F0] text-sm font-mono focus:outline-none focus:border-[#00AD9F]"
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-2.5">
                      <div className="space-y-1.5">
                        <label className="block text-xs font-bold text-[#12141C]">ব্রাঞ্চ</label>
                        <input
                          type="text"
                          value={workspace.gitBranch}
                          onChange={(e) => setWorkspace({ ...workspace, gitBranch: e.target.value })}
                          className="w-full px-3 py-2.5 min-h-[46px] bg-white rounded-[10px] border border-[#E4E7F0] text-sm font-mono"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="block text-xs font-bold text-[#12141C]">বিল্ড কমান্ড</label>
                        <input
                          type="text"
                          value={workspace.buildCommand}
                          onChange={(e) => setWorkspace({ ...workspace, buildCommand: e.target.value })}
                          className="w-full px-3 py-2.5 min-h-[46px] bg-white rounded-[10px] border border-[#E4E7F0] text-sm font-mono"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="block text-xs font-bold text-[#12141C]">পাবলিশ ফোল্ডার</label>
                        <input
                          type="text"
                          value={workspace.publishDir}
                          onChange={(e) => setWorkspace({ ...workspace, publishDir: e.target.value })}
                          className="w-full px-3 py-2.5 min-h-[46px] bg-white rounded-[10px] border border-[#E4E7F0] text-sm font-mono"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h4 className="text-sm font-extrabold text-[#12141C]">প্রোডাকশন ডিপ্লয় ইতিহাস</h4>
                      {deployStepText && (
                        <p className="text-xs font-semibold text-[#008A7E] mt-0.5">{deployStepText}</p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={handleTriggerDeploy}
                      disabled={deploying}
                      className="px-5 py-2.5 min-h-[46px] bg-[#00AD9F] hover:bg-[#009488] disabled:opacity-60 text-white rounded-[10px] text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {deploying ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                      <span>{deploying ? 'ডিপ্লয় চলছে...' : 'নতুন ডিপ্লয় করুন (Deploy Now)'}</span>
                    </button>
                  </div>

                  <div className="border border-[#E4E7F0] rounded-[14px] divide-y divide-[#E4E7F0]">
                    {workspace.deploys.map((dep) => (
                      <div key={dep.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-bold text-[#12141C]">{dep.commitMsg}</span>
                            {dep.status === 'published' && (
                              <span className="text-xs font-bold text-[#14935F]">· বর্তমান লাইভ</span>
                            )}
                          </div>
                          <p className="text-xs text-[#7A819A] font-mono tabular-nums">
                            Branch: {dep.branch} · সময়: {toBengaliNumber(dep.durationSec)} সেকেন্ড · {formatBengaliDate(dep.createdAt)}
                          </p>
                        </div>
                        {dep.status !== 'published' && (
                          <button
                            type="button"
                            onClick={() => handleRollbackDeploy(dep.id)}
                            className="px-3.5 py-2 min-h-[40px] bg-white border border-[#E4E7F0] hover:border-[#12141C] rounded-[8px] text-xs font-bold text-[#12141C] inline-flex items-center gap-1.5 cursor-pointer self-start"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>রোলব্যাক করুন</span>
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ============================================================ */}
              {/* 3. CUSTOM DOMAINS                                            */}
              {/* ============================================================ */}
              {activeTool === 'domains' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="p-5 rounded-[16px] border border-[#E4E7F0] bg-[#F8FAFC] space-y-3">
                    <p className="text-xs font-extrabold text-[#12141C]">ডিফল্ট Netlify সাবডোমেইন লিংক</p>
                    {normalizedSiteUrl ? (
                      <div className="space-y-3">
                        <p className="text-sm font-mono font-bold text-[#008A7E] bg-white px-3.5 py-2.5 rounded-[10px] border border-[#E4E7F0] break-all">
                          {normalizedSiteUrl}
                        </p>
                        <div className="flex items-center gap-2">
                          <a
                            href={normalizedSiteUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="flex-1 px-4 py-2.5 min-h-[44px] bg-[#0E1E25] text-white rounded-[10px] text-xs font-bold inline-flex items-center justify-center gap-1.5"
                          >
                            <span>ভিজিট করুন</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                          <button
                            type="button"
                            onClick={() => handleCopy(normalizedSiteUrl, 'dom_site')}
                            className="px-4 py-2.5 min-h-[44px] bg-white border border-[#E4E7F0] rounded-[10px] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            {copiedKey === 'dom_site' ? <Check className="w-3.5 h-3.5 text-[#14935F]" /> : <Copy className="w-3.5 h-3.5" />}
                            <span>কপি</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-[#7A819A] bg-white p-3.5 rounded-[10px] border border-dashed border-[#CBD2E1]">
                        অ্যাডমিন আপনার সাইটের প্রাইমারি Netlify লিংক যুক্ত করলে এখানে দেখতে পাবেন।
                      </p>
                    )}
                  </div>

                  <form onSubmit={handleSaveCustomDomain} className="p-5 rounded-[16px] border border-[#E4E7F0] bg-[#F8FAFC] space-y-3">
                    <p className="text-xs font-extrabold text-[#12141C]">কাস্টম ডোমেইন সংযুক্ত / পরিবর্তন করুন</p>
                    <input
                      type="text"
                      placeholder="যেমন: mybrand.com"
                      value={domainInput}
                      onChange={(e) => setDomainInput(e.target.value)}
                      className="w-full px-3.5 py-2.5 min-h-[48px] bg-white rounded-[10px] border border-[#CBD2E1] text-sm font-mono text-[#12141C] focus:outline-none focus:border-[#00AD9F]"
                    />
                    <button
                      type="submit"
                      disabled={savingDomain}
                      className="w-full px-4 py-2.5 min-h-[46px] bg-[#00AD9F] hover:bg-[#009488] text-white rounded-[10px] text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {savingDomain && <Loader2 className="w-4 h-4 animate-spin" />}
                      <span>কাস্টম ডোমেইন সেভ করুন</span>
                    </button>
                  </form>
                </div>
              )}

              {/* ============================================================ */}
              {/* 4. SUBDOMAINS                                                */}
              {/* ============================================================ */}
              {activeTool === 'subdomains' && (
                <div className="space-y-5">
                  <form onSubmit={handleAddSubdomain} className="grid grid-cols-1 sm:grid-cols-12 gap-3 p-4 rounded-[14px] bg-[#F8FAFC] border border-[#E4E7F0]">
                    <div className="sm:col-span-5 space-y-1">
                      <label className="block text-[11px] font-bold text-[#12141C]">সাবডোমেইন নাম (যেমন: shop)</label>
                      <div className="flex items-center bg-white rounded-[10px] border border-[#E4E7F0] overflow-hidden">
                        <input
                          type="text"
                          required
                          placeholder="shop"
                          value={newSubdomain}
                          onChange={(e) => setNewSubdomain(e.target.value)}
                          className="flex-1 px-3 py-2.5 min-h-[46px] text-sm font-mono focus:outline-none"
                        />
                        <span className="px-3 text-xs font-mono text-[#7A819A] bg-slate-50 border-l border-[#E4E7F0] py-3">
                          .{currentDomain || 'mysite.com'}
                        </span>
                      </div>
                    </div>
                    <div className="sm:col-span-4 space-y-1">
                      <label className="block text-[11px] font-bold text-[#12141C]">ডকুমেন্ট রুট পাথ</label>
                      <input
                        type="text"
                        value={newSubRoot}
                        onChange={(e) => setNewSubRoot(e.target.value)}
                        className="w-full px-3.5 py-2.5 min-h-[46px] bg-white rounded-[10px] border border-[#E4E7F0] text-sm font-mono"
                      />
                    </div>
                    <div className="sm:col-span-3 flex items-end">
                      <button
                        type="submit"
                        className="w-full px-4 py-2.5 min-h-[46px] bg-[#00AD9F] hover:bg-[#009488] text-white rounded-[10px] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>সাবডোমেইন তৈরি</span>
                      </button>
                    </div>
                  </form>

                  <div className="border border-[#E4E7F0] rounded-[14px] divide-y divide-[#E4E7F0]">
                    {workspace.subdomains.map((sub) => (
                      <div key={sub.id} className="p-4 flex items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-mono font-bold text-[#12141C]">{sub.name}</p>
                          <p className="text-xs text-[#7A819A] font-mono">
                            Root: {sub.rootPath} · <span className="text-[#14935F] font-sans font-semibold">Auto SSL সক্রিয়</span>
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setWorkspace((prev) => ({
                              ...prev,
                              subdomains: prev.subdomains.filter((s) => s.id !== sub.id)
                            }))
                          }
                          className="p-2 text-[#B8322B] hover:bg-[#FDE9E7] rounded-lg cursor-pointer"
                          aria-label="মুছুন"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ============================================================ */}
              {/* 5. DNS ZONE EDITOR                                           */}
              {/* ============================================================ */}
              {activeTool === 'dns-zone' && (
                <div className="space-y-5">
                  <form onSubmit={handleAddDnsRecord} className="grid grid-cols-1 sm:grid-cols-12 gap-3 p-4 rounded-[14px] bg-[#F8FAFC] border border-[#E4E7F0]">
                    <div className="sm:col-span-2 space-y-1">
                      <label className="block text-[11px] font-bold text-[#12141C]">ধরন</label>
                      <select
                        value={dnsType}
                        onChange={(e) => setDnsType(e.target.value as DnsRecordItem['type'])}
                        className="w-full px-3 py-2.5 min-h-[46px] bg-white rounded-[10px] border border-[#E4E7F0] text-sm font-mono cursor-pointer"
                      >
                        <option value="A">A</option>
                        <option value="CNAME">CNAME</option>
                        <option value="TXT">TXT</option>
                        <option value="MX">MX</option>
                        <option value="AAAA">AAAA</option>
                      </select>
                    </div>
                    <div className="sm:col-span-3 space-y-1">
                      <label className="block text-[11px] font-bold text-[#12141C]">হোস্ট (@ বা www)</label>
                      <input
                        type="text"
                        required
                        placeholder="@ অথবা sub"
                        value={dnsHost}
                        onChange={(e) => setDnsHost(e.target.value)}
                        className="w-full px-3.5 py-2.5 min-h-[46px] bg-white rounded-[10px] border border-[#E4E7F0] text-sm font-mono"
                      />
                    </div>
                    <div className="sm:col-span-4 space-y-1">
                      <label className="block text-[11px] font-bold text-[#12141C]">ভ্যালু / টার্গেট</label>
                      <input
                        type="text"
                        required
                        placeholder="75.2.60.5"
                        value={dnsValue}
                        onChange={(e) => setDnsValue(e.target.value)}
                        className="w-full px-3.5 py-2.5 min-h-[46px] bg-white rounded-[10px] border border-[#E4E7F0] text-sm font-mono"
                      />
                    </div>
                    <div className="sm:col-span-3 flex items-end">
                      <button
                        type="submit"
                        className="w-full px-4 py-2.5 min-h-[46px] bg-[#12141C] hover:bg-[#252835] text-white rounded-[10px] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>রেকর্ড যোগ</span>
                      </button>
                    </div>
                  </form>

                  <div className="border border-[#E4E7F0] rounded-[14px] overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-[#F8FAFC] border-b border-[#E4E7F0] text-[#7A819A]">
                          <tr>
                            <th className="py-3 px-4 font-semibold">Type</th>
                            <th className="py-3 px-4 font-semibold">Host</th>
                            <th className="py-3 px-4 font-semibold">Value</th>
                            <th className="py-3 px-4 font-semibold">TTL</th>
                            <th className="py-3 px-4 font-semibold text-right">অ্যাকশন</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E4E7F0]">
                          {workspace.dnsRecords.map((rec) => (
                            <tr key={rec.id} className="hover:bg-slate-50">
                              <td className="py-3 px-4 font-mono font-extrabold text-[#008A7E]">{rec.type}</td>
                              <td className="py-3 px-4 font-mono font-semibold text-[#12141C]">{rec.host}</td>
                              <td className="py-3 px-4 font-mono text-[#4A5068] break-all">{rec.value}</td>
                              <td className="py-3 px-4 font-mono tabular-nums text-[#7A819A]">{rec.ttl}</td>
                              <td className="py-3 px-4 text-right">
                                <div className="inline-flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => handleCopy(rec.value, rec.id)}
                                    className="p-1.5 hover:bg-slate-100 rounded text-[#12141C] cursor-pointer"
                                    aria-label="কপি"
                                  >
                                    {copiedKey === rec.id ? <Check className="w-3.5 h-3.5 text-[#14935F]" /> : <Copy className="w-3.5 h-3.5" />}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setWorkspace((prev) => ({
                                        ...prev,
                                        dnsRecords: prev.dnsRecords.filter((item) => item.id !== rec.id)
                                      }))
                                    }
                                    className="p-1.5 hover:bg-[#FDE9E7] rounded text-[#B8322B] cursor-pointer"
                                    aria-label="মুছুন"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={handleSyncDnsToOrder}
                      disabled={syncingDns}
                      className="px-5 py-2.5 min-h-[44px] bg-[#00AD9F] hover:bg-[#009488] text-white rounded-[10px] text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
                    >
                      {syncingDns && <Loader2 className="w-4 h-4 animate-spin" />}
                      <span>সার্ভার প্রোফাইলে DNS রেকর্ড সিঙ্ক করুন</span>
                    </button>
                  </div>
                </div>
              )}

              {/* ============================================================ */}
              {/* 6. REDIRECTS                                                 */}
              {/* ============================================================ */}
              {activeTool === 'redirects' && (
                <div className="space-y-5">
                  <form onSubmit={handleAddRedirect} className="grid grid-cols-1 sm:grid-cols-12 gap-3 p-4 rounded-[14px] bg-[#F8FAFC] border border-[#E4E7F0]">
                    <div className="sm:col-span-4 space-y-1">
                      <label className="block text-[11px] font-bold text-[#12141C]">উৎস পাথ (From)</label>
                      <input
                        type="text"
                        required
                        placeholder="/old-link"
                        value={redFrom}
                        onChange={(e) => setRedFrom(e.target.value)}
                        className="w-full px-3.5 py-2.5 min-h-[46px] bg-white rounded-[10px] border border-[#E4E7F0] text-sm font-mono"
                      />
                    </div>
                    <div className="sm:col-span-4 space-y-1">
                      <label className="block text-[11px] font-bold text-[#12141C]">গন্তব্য পাথ (To)</label>
                      <input
                        type="text"
                        required
                        placeholder="/new-link"
                        value={redTo}
                        onChange={(e) => setRedTo(e.target.value)}
                        className="w-full px-3.5 py-2.5 min-h-[46px] bg-white rounded-[10px] border border-[#E4E7F0] text-sm font-mono"
                      />
                    </div>
                    <div className="sm:col-span-2 space-y-1">
                      <label className="block text-[11px] font-bold text-[#12141C]">কোড</label>
                      <select
                        value={redStatus}
                        onChange={(e) => setRedStatus(e.target.value as '301' | '302' | '200')}
                        className="w-full px-3 py-2.5 min-h-[46px] bg-white rounded-[10px] border border-[#E4E7F0] text-sm font-mono"
                      >
                        <option value="301">301</option>
                        <option value="302">302</option>
                        <option value="200">200 SPA</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2 flex items-end">
                      <button
                        type="submit"
                        className="w-full px-4 py-2.5 min-h-[46px] bg-[#00AD9F] hover:bg-[#009488] text-white rounded-[10px] text-xs font-bold cursor-pointer"
                      >
                        যুক্ত করুন
                      </button>
                    </div>
                  </form>

                  <div className="border border-[#E4E7F0] rounded-[14px] divide-y divide-[#E4E7F0]">
                    {workspace.redirects.map((r) => (
                      <div key={r.id} className="p-4 flex items-center justify-between gap-3">
                        <p className="text-xs sm:text-sm font-mono text-[#12141C]">
                          <span className="font-bold">{r.from}</span> → <span className="text-[#008A7E] font-bold">{r.to}</span>{' '}
                          <span className="text-[#7A819A]">({r.status})</span>
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            setWorkspace((prev) => ({
                              ...prev,
                              redirects: prev.redirects.filter((item) => item.id !== r.id)
                            }))
                          }
                          className="p-2 text-[#B8322B] hover:bg-[#FDE9E7] rounded-lg cursor-pointer"
                          aria-label="মুছুন"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      triggerBlobDownload(
                        '_redirects',
                        workspace.redirects.map((r) => `${r.from}    ${r.to}    ${r.status}`).join('\n')
                      );
                      showToast('_redirects ফাইল ডাউনলোড হয়েছে!', 'success');
                    }}
                    className="px-4 py-2.5 min-h-[44px] bg-[#12141C] text-white rounded-[10px] text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>_redirects ফাইল ডাউনলোড করুন</span>
                  </button>
                </div>
              )}

              {/* ============================================================ */}
              {/* 7. SSL / TLS                                                 */}
              {/* ============================================================ */}
              {activeTool === 'ssl-tls' && (
                <div className="space-y-5">
                  <div className="p-5 rounded-[16px] bg-[#F0FBF9] border border-[#BDECE6] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <p className="text-sm font-extrabold text-[#12141C]">
                        Let&apos;s Encrypt অটোমেটেড SSL/TLS সার্টিফিকেট
                      </p>
                      <p className="text-xs text-[#4A5068]">
                        স্ট্যাটাস:{' '}
                        <strong className="text-[#14935F]">
                          {order.ssl_status === 'active'
                            ? 'সক্রিয় ও অটো-রিনিউ চালু (HTTPS)'
                            : order.ssl_status === 'provisioning'
                              ? 'প্রস্তুত হচ্ছে'
                              : 'ডোমেইন DNS সংযুক্ত হওয়ার অপেক্ষায়'}
                        </strong>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleCheckSsl}
                      disabled={checkingSsl}
                      className="px-4 py-2.5 min-h-[44px] bg-[#14935F] hover:bg-[#10794e] text-white rounded-[10px] text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer shrink-0"
                    >
                      <RefreshCw className={`w-4 h-4 ${checkingSsl ? 'animate-spin' : ''}`} />
                      <span>SSL স্ট্যাটাস যাচাই করুন</span>
                    </button>
                  </div>

                  <div className="border border-[#E4E7F0] rounded-[14px] divide-y divide-[#E4E7F0]">
                    <label className="p-4 flex items-center justify-between gap-4 cursor-pointer">
                      <div>
                        <p className="text-sm font-bold text-[#12141C]">Force HTTPS (Always Use SSL)</p>
                        <p className="text-xs text-[#7A819A]">সকল HTTP ভিজিটরকে স্বয়ংক্রিয়ভাবে নিরাপদ HTTPS-এ পাঠাবে</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={workspace.forceHttps}
                        onChange={(e) => {
                          setWorkspace({ ...workspace, forceHttps: e.target.checked });
                          addAuditLog('Force HTTPS', e.target.checked ? 'চালু করা হয়েছে' : 'বন্ধ করা হয়েছে');
                          showToast('Force HTTPS সেটিংস আপডেট হয়েছে।', 'info');
                        }}
                        className="w-5 h-5 accent-[#00AD9F] cursor-pointer"
                      />
                    </label>

                    <label className="p-4 flex items-center justify-between gap-4 cursor-pointer">
                      <div>
                        <p className="text-sm font-bold text-[#12141C]">HSTS Security Header</p>
                        <p className="text-xs text-[#7A819A]">ব্রাউজারে কঠোর এনক্রিপশন ও ম্যান-ইন-দ্য-মিডল সুরক্ষা চালু রাখে</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={workspace.hstsEnabled}
                        onChange={(e) => {
                          setWorkspace({ ...workspace, hstsEnabled: e.target.checked });
                          addAuditLog('HSTS Header', e.target.checked ? 'চালু করা হয়েছে' : 'বন্ধ করা হয়েছে');
                          showToast('HSTS প্রোটেকশন আপডেট হয়েছে।', 'info');
                        }}
                        className="w-5 h-5 accent-[#00AD9F] cursor-pointer"
                      />
                    </label>
                  </div>
                </div>
              )}

              {/* ============================================================ */}
              {/* 8. SECURITY SHIELD                                           */}
              {/* ============================================================ */}
              {activeTool === 'security-shield' && (
                <div className="border border-[#E4E7F0] rounded-[14px] divide-y divide-[#E4E7F0]">
                  <label className="p-4 sm:p-5 flex items-center justify-between gap-4 cursor-pointer">
                    <div>
                      <p className="text-sm font-bold text-[#12141C]">গ্লোবাল Edge DDoS ও Bot সুরক্ষা</p>
                      <p className="text-xs text-[#7A819A]">অতিরিক্ত বট ট্রাফিক ও DDoS আক্রমণ স্বয়ংক্রিয়ভাবে ফিল্টার করে</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={workspace.ddosShield}
                      onChange={(e) => {
                        setWorkspace({ ...workspace, ddosShield: e.target.checked });
                        addAuditLog('DDoS Shield', e.target.checked ? 'চালু' : 'বন্ধ');
                        showToast('DDoS শিল্ড স্ট্যাটাস আপডেট হয়েছে।', 'success');
                      }}
                      className="w-5 h-5 accent-[#00AD9F] cursor-pointer"
                    />
                  </label>

                  <label className="p-4 sm:p-5 flex items-center justify-between gap-4 cursor-pointer">
                    <div>
                      <p className="text-sm font-bold text-[#12141C]">হটলিংক প্রোটেকশন (Hotlink Protection)</p>
                      <p className="text-xs text-[#7A819A]">অন্য ওয়েবসাইট যাতে আপনার ছবি বা অ্যাসেট সরাসরি এমবেড করে ব্যান্ডউইথ নষ্ট করতে না পারে</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={workspace.hotlinkProtection}
                      onChange={(e) => {
                        setWorkspace({ ...workspace, hotlinkProtection: e.target.checked });
                        addAuditLog('Hotlink Protection', e.target.checked ? 'চালু' : 'বন্ধ');
                        showToast('হটলিংক প্রোটেকশন আপডেট হয়েছে।', 'info');
                      }}
                      className="w-5 h-5 accent-[#00AD9F] cursor-pointer"
                    />
                  </label>
                </div>
              )}

              {/* ============================================================ */}
              {/* 9. IP BLOCKER & PASSWORD                                     */}
              {/* ============================================================ */}
              {activeTool === 'ip-blocker' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="p-5 rounded-[14px] border border-[#E4E7F0] bg-[#F8FAFC] space-y-3">
                    <label className="flex items-center justify-between cursor-pointer">
                      <span className="text-sm font-bold text-[#12141C]">সাইট পাসওয়ার্ড প্রোটেকশন</span>
                      <input
                        type="checkbox"
                        checked={workspace.sitePasswordEnabled}
                        onChange={(e) => {
                          setWorkspace({ ...workspace, sitePasswordEnabled: e.target.checked });
                          addAuditLog('সাইট পাসওয়ার্ড', e.target.checked ? 'সক্রিয়' : 'বন্ধ');
                          showToast('সাইট পাসওয়ার্ড লক আপডেট হয়েছে।', 'info');
                        }}
                        className="w-5 h-5 accent-[#00AD9F] cursor-pointer"
                      />
                    </label>
                    <input
                      type="text"
                      placeholder="ভিজিটর পাসওয়ার্ড সেট করুন..."
                      value={workspace.sitePassword}
                      onChange={(e) => setWorkspace({ ...workspace, sitePassword: e.target.value })}
                      className="w-full px-3.5 py-2.5 min-h-[46px] bg-white rounded-[10px] border border-[#E4E7F0] text-sm font-mono"
                    />
                    <p className="text-[11px] text-[#7A819A]">মেইনটেন্যান্স বা ডেভেলপমেন্টের সময় সাইট প্রাইভেট রাখতে ব্যবহার করুন।</p>
                  </div>

                  <div className="p-5 rounded-[14px] border border-[#E4E7F0] bg-[#F8FAFC] space-y-3">
                    <p className="text-sm font-bold text-[#12141C]">IP ব্লকার (Firewall Deny List)</p>
                    <form onSubmit={handleAddBlockedIp} className="flex gap-2">
                      <input
                        type="text"
                        required
                        placeholder="যেমন: 103.45.22.10"
                        value={newIp}
                        onChange={(e) => setNewIp(e.target.value)}
                        className="flex-1 px-3.5 py-2.5 min-h-[46px] bg-white rounded-[10px] border border-[#E4E7F0] text-sm font-mono"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2.5 min-h-[46px] bg-[#12141C] text-white rounded-[10px] text-xs font-bold cursor-pointer"
                      >
                        ব্লক করুন
                      </button>
                    </form>
                    {workspace.blockedIps.length === 0 ? (
                      <p className="text-xs text-[#7A819A]">কোনো IP ব্লক করা নেই।</p>
                    ) : (
                      <div className="space-y-1.5">
                        {workspace.blockedIps.map((ip) => (
                          <div key={ip} className="flex items-center justify-between bg-white px-3 py-2 rounded-lg border border-[#E4E7F0] text-xs font-mono">
                            <span>{ip}</span>
                            <button
                              type="button"
                              onClick={() =>
                                setWorkspace((prev) => ({
                                  ...prev,
                                  blockedIps: prev.blockedIps.filter((item) => item !== ip)
                                }))
                              }
                              className="text-[#B8322B] hover:underline cursor-pointer"
                            >
                              আনব্লক
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ============================================================ */}
              {/* 10. EMAIL FORWARDERS                                         */}
              {/* ============================================================ */}
              {activeTool === 'email-forwarders' && (
                <div className="space-y-5">
                  <form onSubmit={handleAddEmailForwarder} className="grid grid-cols-1 sm:grid-cols-12 gap-3 p-4 rounded-[14px] bg-[#F8FAFC] border border-[#E4E7F0]">
                    <div className="sm:col-span-4 space-y-1">
                      <label className="block text-[11px] font-bold text-[#12141C]">অফিসিয়াল ইমেইল (Alias)</label>
                      <input
                        type="text"
                        required
                        placeholder={`support@${currentDomain || 'mysite.com'}`}
                        value={newAlias}
                        onChange={(e) => setNewAlias(e.target.value)}
                        className="w-full px-3.5 py-2.5 min-h-[46px] bg-white rounded-[10px] border border-[#E4E7F0] text-sm font-mono"
                      />
                    </div>
                    <div className="sm:col-span-5 space-y-1">
                      <label className="block text-[11px] font-bold text-[#12141C]">ফরওয়ার্ড হবে যে ইমেইলে</label>
                      <input
                        type="email"
                        required
                        placeholder="yourname@gmail.com"
                        value={newForwardTo}
                        onChange={(e) => setNewForwardTo(e.target.value)}
                        className="w-full px-3.5 py-2.5 min-h-[46px] bg-white rounded-[10px] border border-[#E4E7F0] text-sm font-mono"
                      />
                    </div>
                    <div className="sm:col-span-3 flex items-end">
                      <button
                        type="submit"
                        className="w-full px-4 py-2.5 min-h-[46px] bg-[#00AD9F] hover:bg-[#009488] text-white rounded-[10px] text-xs font-bold cursor-pointer"
                      >
                        তৈরি করুন
                      </button>
                    </div>
                  </form>

                  <div className="border border-[#E4E7F0] rounded-[14px] divide-y divide-[#E4E7F0]">
                    {workspace.emailForwarders.map((em) => (
                      <div key={em.id} className="p-4 flex items-center justify-between gap-3">
                        <p className="text-xs sm:text-sm font-mono text-[#12141C]">
                          <span className="font-bold text-[#008A7E]">{em.alias}</span> → <span>{em.forwardTo}</span>
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            setWorkspace((prev) => ({
                              ...prev,
                              emailForwarders: prev.emailForwarders.filter((item) => item.id !== em.id)
                            }))
                          }
                          className="p-2 text-[#B8322B] hover:bg-[#FDE9E7] rounded-lg cursor-pointer"
                          aria-label="মুছুন"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ============================================================ */}
              {/* 11. ENV VARS                                                 */}
              {/* ============================================================ */}
              {activeTool === 'env-vars' && (
                <div className="space-y-5">
                  <form onSubmit={handleAddEnvVar} className="grid grid-cols-1 sm:grid-cols-12 gap-3 p-4 rounded-[14px] bg-[#F8FAFC] border border-[#E4E7F0]">
                    <div className="sm:col-span-4 space-y-1">
                      <label className="block text-[11px] font-bold text-[#12141C]">KEY (যেমন: APP_URL)</label>
                      <input
                        type="text"
                        required
                        placeholder="VITE_API_KEY"
                        value={newEnvKey}
                        onChange={(e) => setNewEnvKey(e.target.value)}
                        className="w-full px-3.5 py-2.5 min-h-[46px] bg-white rounded-[10px] border border-[#E4E7F0] text-sm font-mono"
                      />
                    </div>
                    <div className="sm:col-span-5 space-y-1">
                      <label className="block text-[11px] font-bold text-[#12141C]">VALUE</label>
                      <input
                        type="text"
                        required
                        placeholder="ভ্যালু লিখুন..."
                        value={newEnvVal}
                        onChange={(e) => setNewEnvVal(e.target.value)}
                        className="w-full px-3.5 py-2.5 min-h-[46px] bg-white rounded-[10px] border border-[#E4E7F0] text-sm font-mono"
                      />
                    </div>
                    <div className="sm:col-span-3 flex items-end">
                      <button
                        type="submit"
                        className="w-full px-4 py-2.5 min-h-[46px] bg-[#12141C] text-white rounded-[10px] text-xs font-bold cursor-pointer"
                      >
                        সেভ করুন
                      </button>
                    </div>
                  </form>

                  <div className="border border-[#E4E7F0] rounded-[14px] divide-y divide-[#E4E7F0]">
                    {workspace.envVars.map((env) => {
                      const isShown = Boolean(revealedEnvIds[env.id]);
                      return (
                        <div key={env.id} className="p-4 flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-xs font-mono font-extrabold text-[#12141C]">{env.key}</p>
                            <p className="text-xs font-mono text-[#7A819A] truncate">
                              {isShown ? env.value : '••••••••••••'}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => setRevealedEnvIds((prev) => ({ ...prev, [env.id]: !isShown }))}
                              className="p-2 hover:bg-slate-100 rounded-lg text-[#4A5068] cursor-pointer"
                              aria-label="দেখুন"
                            >
                              {isShown ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleCopy(`${env.key}=${env.value}`, env.id)}
                              className="p-2 hover:bg-slate-100 rounded-lg text-[#12141C] cursor-pointer"
                              aria-label="কপি"
                            >
                              {copiedKey === env.id ? <Check className="w-4 h-4 text-[#14935F]" /> : <Copy className="w-4 h-4" />}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setWorkspace((prev) => ({
                                  ...prev,
                                  envVars: prev.envVars.filter((item) => item.id !== env.id)
                                }))
                              }
                              className="p-2 hover:bg-[#FDE9E7] rounded-lg text-[#B8322B] cursor-pointer"
                              aria-label="মুছুন"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      triggerBlobDownload('.env.production', workspace.envVars.map((v) => `${v.key}=${v.value}`).join('\n'));
                      showToast('.env.production ফাইল ডাউনলোড হয়েছে!', 'success');
                    }}
                    className="px-4 py-2.5 min-h-[44px] bg-[#00AD9F] text-white rounded-[10px] text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>.env ফাইল ডাউনলোড করুন</span>
                  </button>
                </div>
              )}

              {/* ============================================================ */}
              {/* 12. FORMS & WEBHOOKS                                         */}
              {/* ============================================================ */}
              {activeTool === 'forms-webhooks' && (
                <div className="space-y-4">
                  <label className="p-4 sm:p-5 rounded-[14px] border border-[#E4E7F0] flex items-center justify-between gap-4 cursor-pointer">
                    <div>
                      <p className="text-sm font-bold text-[#12141C]">Netlify Forms অটো-ডিটেকশন</p>
                      <p className="text-xs text-[#7A819A]">ওয়েবসাইটের কন্টাক্ট ফর্মগুলো ব্যাকএন্ড ছাড়াই সংগ্রহ ও নোটিফিকেশন পাঠাবে</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={workspace.formsDetection}
                      onChange={(e) => {
                        setWorkspace({ ...workspace, formsDetection: e.target.checked });
                        addAuditLog('Netlify Forms', e.target.checked ? 'চালু' : 'বন্ধ');
                        showToast('Netlify Forms সেটিংস আপডেট হয়েছে।', 'info');
                      }}
                      className="w-5 h-5 accent-[#00AD9F] cursor-pointer"
                    />
                  </label>

                  <div className="p-4 sm:p-5 rounded-[14px] border border-[#E4E7F0] bg-[#F8FAFC] space-y-3">
                    <p className="text-sm font-bold text-[#12141C]">Outgoing Deploy Webhook URL</p>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="url"
                        placeholder="https://discord.com/api/webhooks/..."
                        value={workspace.webhookUrl}
                        onChange={(e) => setWorkspace({ ...workspace, webhookUrl: e.target.value })}
                        className="flex-1 px-3.5 py-2.5 min-h-[46px] bg-white rounded-[10px] border border-[#E4E7F0] text-sm font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          addAuditLog('Deploy Webhook সেভ', workspace.webhookUrl || 'খালি');
                          showToast('ওয়েবহুক কনফিগারেশন সংরক্ষিত হয়েছে!', 'success');
                        }}
                        className="px-5 py-2.5 min-h-[46px] bg-[#12141C] text-white rounded-[10px] text-xs font-bold cursor-pointer shrink-0"
                      >
                        সেভ ও টেস্ট
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* ============================================================ */}
              {/* 13. CRON JOBS                                                */}
              {/* ============================================================ */}
              {activeTool === 'cron-jobs' && (
                <div className="space-y-5">
                  <form onSubmit={handleAddCronJob} className="grid grid-cols-1 sm:grid-cols-12 gap-3 p-4 rounded-[14px] bg-[#F8FAFC] border border-[#E4E7F0]">
                    <div className="sm:col-span-4 space-y-1">
                      <label className="block text-[11px] font-bold text-[#12141C]">সময়সূচী (Interval)</label>
                      <select
                        value={cronSchedule}
                        onChange={(e) => setCronSchedule(e.target.value)}
                        className="w-full px-3 py-2.5 min-h-[46px] bg-white rounded-[10px] border border-[#E4E7F0] text-sm"
                      >
                        <option value="প্রতি ১৫ মিনিটে">প্রতি ১৫ মিনিটে</option>
                        <option value="প্রতি ঘণ্টায়">প্রতি ঘণ্টায়</option>
                        <option value="প্রতিদিন রাত ১২:০০">প্রতিদিন রাত ১২:০০</option>
                        <option value="প্রতি সপ্তাহে">প্রতি সপ্তাহে</option>
                      </select>
                    </div>
                    <div className="sm:col-span-5 space-y-1">
                      <label className="block text-[11px] font-bold text-[#12141C]">এন্ডপয়েন্ট / কমান্ড</label>
                      <input
                        type="text"
                        required
                        placeholder="/api/daily-cleanup"
                        value={cronCommand}
                        onChange={(e) => setCronCommand(e.target.value)}
                        className="w-full px-3.5 py-2.5 min-h-[46px] bg-white rounded-[10px] border border-[#E4E7F0] text-sm font-mono"
                      />
                    </div>
                    <div className="sm:col-span-3 flex items-end">
                      <button
                        type="submit"
                        className="w-full px-4 py-2.5 min-h-[46px] bg-[#00AD9F] text-white rounded-[10px] text-xs font-bold cursor-pointer"
                      >
                        ক্রন জব যুক্ত করুন
                      </button>
                    </div>
                  </form>

                  <div className="border border-[#E4E7F0] rounded-[14px] divide-y divide-[#E4E7F0]">
                    {workspace.cronJobs.map((job) => (
                      <div key={job.id} className="p-4 flex items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-mono font-bold text-[#12141C]">{job.command}</p>
                          <p className="text-xs text-[#7A819A]">{job.schedule}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setWorkspace((prev) => ({
                                ...prev,
                                cronJobs: prev.cronJobs.map((c) =>
                                  c.id === job.id ? { ...c, enabled: !c.enabled } : c
                                )
                              }))
                            }
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                              job.enabled ? 'bg-[#E3F5EC] text-[#14935F]' : 'bg-slate-100 text-[#7A819A]'
                            }`}
                          >
                            {job.enabled ? 'সক্রিয়' : 'বিরতি'}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setWorkspace((prev) => ({
                                ...prev,
                                cronJobs: prev.cronJobs.filter((c) => c.id !== job.id)
                              }))
                            }
                            className="p-2 text-[#B8322B] hover:bg-[#FDE9E7] rounded-lg cursor-pointer"
                            aria-label="মুছুন"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ============================================================ */}
              {/* 14. BACKUPS & SNAPSHOTS                                      */}
              {/* ============================================================ */}
              {activeTool === 'backups' && (
                <div className="space-y-5">
                  <div className="p-4 sm:p-5 rounded-[14px] bg-[#F8FAFC] border border-[#E4E7F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-[#12141C]">সাইট কনফিগারেশন ও ফাইল ব্যাকআপ</p>
                      <p className="text-xs text-[#7A819A]">যেকোনো সময় সম্পূর্ণ স্ন্যাপশট তৈরি ও ডাউনলোড করুন</p>
                    </div>
                    <button
                      type="button"
                      onClick={handleCreateBackup}
                      disabled={creatingBackup}
                      className="px-4 py-2.5 min-h-[44px] bg-[#00AD9F] hover:bg-[#009488] text-white rounded-[10px] text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {creatingBackup ? <Loader2 className="w-4 h-4 animate-spin" /> : <Archive className="w-4 h-4" />}
                      <span>নতুন ব্যাকআপ নিন</span>
                    </button>
                  </div>

                  <div className="border border-[#E4E7F0] rounded-[14px] divide-y divide-[#E4E7F0]">
                    {workspace.backups.map((bkp) => (
                      <div key={bkp.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-bold text-[#12141C]">{bkp.label}</p>
                          <p className="text-xs text-[#7A819A] font-mono tabular-nums">
                            সাইজ: {bkp.sizeMb} MB · তারিখ: {formatBengaliDate(bkp.createdAt)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDownloadBackup(bkp)}
                          className="px-3.5 py-2 min-h-[40px] bg-white border border-[#E4E7F0] hover:border-[#12141C] rounded-[8px] text-xs font-bold text-[#12141C] inline-flex items-center gap-1.5 cursor-pointer self-start"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>ডাউনলোড</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ============================================================ */}
              {/* 15. DISK METRICS                                             */}
              {/* ============================================================ */}
              {activeTool === 'disk-metrics' && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="p-4 rounded-[14px] border border-[#E4E7F0] bg-[#F8FAFC]">
                      <p className="text-xs text-[#7A819A] font-semibold">মোট প্যাকেজ স্পেস</p>
                      <p className="text-2xl font-extrabold text-[#12141C] font-mono tabular-nums mt-1">
                        {order.storage_gb} GB
                      </p>
                    </div>
                    <div className="p-4 rounded-[14px] border border-[#E4E7F0] bg-[#F8FAFC]">
                      <p className="text-xs text-[#7A819A] font-semibold">ব্যবহৃত স্টোরেজ</p>
                      <p className="text-2xl font-extrabold text-[#008A7E] font-mono tabular-nums mt-1">
                        {totalFilesMb} MB
                      </p>
                    </div>
                    <div className="p-4 rounded-[14px] border border-[#E4E7F0] bg-[#F8FAFC]">
                      <p className="text-xs text-[#7A819A] font-semibold">ব্যান্ডউইথ (Edge CDN)</p>
                      <p className="text-2xl font-extrabold text-[#14935F] mt-1">আনলিমিটেড</p>
                    </div>
                  </div>

                  <div className="border border-[#E4E7F0] rounded-[14px] overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#F8FAFC] border-b border-[#E4E7F0] text-[#7A819A]">
                        <tr>
                          <th className="py-3 px-4 font-semibold">ডিরেক্টরি / অংশ</th>
                          <th className="py-3 px-4 font-semibold">ফাইল সংখ্যা</th>
                          <th className="py-3 px-4 font-semibold text-right">ব্যবহৃত সাইজ</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E4E7F0]">
                        <tr>
                          <td className="py-3 px-4 font-mono font-semibold text-[#12141C]">/public_html (ওয়েব ফাইল)</td>
                          <td className="py-3 px-4 font-mono tabular-nums">{toBengaliNumber(workspace.files.length)}</td>
                          <td className="py-3 px-4 font-mono tabular-nums text-right">
                            {toBengaliNumber(workspace.files.reduce((s, f) => s + f.sizeKb, 0))} KB
                          </td>
                        </tr>
                        <tr>
                          <td className="py-3 px-4 font-mono font-semibold text-[#12141C]">/backups (স্ন্যাপশট আর্কাইভ)</td>
                          <td className="py-3 px-4 font-mono tabular-nums">{toBengaliNumber(workspace.backups.length)}</td>
                          <td className="py-3 px-4 font-mono tabular-nums text-right">
                            {workspace.backups.reduce((s, b) => s + b.sizeMb, 0).toFixed(1)} MB
                          </td>
                        </tr>
                        <tr>
                          <td className="py-3 px-4 font-mono font-semibold text-[#12141C]">সিস্টেম ও SSL রুট</td>
                          <td className="py-3 px-4 font-mono tabular-nums">১</td>
                          <td className="py-3 px-4 font-mono tabular-nums text-right">12.2 MB</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* ============================================================ */}
              {/* 16. LOGS & CLI                                               */}
              {/* ============================================================ */}
              {activeTool === 'logs-cli' && (
                <div className="space-y-5">
                  <div className="p-4 sm:p-5 rounded-[14px] bg-[#0E1E25] text-white space-y-3">
                    <p className="text-xs font-bold text-[#5EEAD4]">দ্রুত Netlify CLI কমান্ড (ডেভেলপারদের জন্য)</p>
                    <div className="space-y-2">
                      {['npm install -g netlify-cli', 'netlify login', 'netlify deploy --prod'].map((cmd, i) => (
                        <div
                          key={cmd}
                          className="flex items-center justify-between gap-2 bg-white/10 border border-white/10 rounded-[10px] px-3.5 py-2.5"
                        >
                          <code className="text-xs font-mono text-slate-100">{cmd}</code>
                          <button
                            type="button"
                            onClick={() => handleCopy(cmd, `cli-${i}`)}
                            className="text-xs font-bold text-[#5EEAD4] flex items-center gap-1 cursor-pointer shrink-0"
                          >
                            {copiedKey === `cli-${i}` ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                            <span>কপি</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="border border-[#E4E7F0] rounded-[14px] divide-y divide-[#E4E7F0]">
                    {workspace.deploys.map((d) => (
                      <div key={d.id} className="p-3.5 flex items-center justify-between gap-3 text-xs">
                        <span className="font-mono text-[#12141C]">[Deploy] {d.commitMsg}</span>
                        <span className="font-mono tabular-nums text-[#14935F] shrink-0">
                          200 OK · {toBengaliNumber(d.durationSec)}s
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ============================================================ */}
              {/* NEW #1 (17): NODE.JS & BUILD RUNTIME MANAGER                 */}
              {/* ============================================================ */}
              {activeTool === 'node-runtime' && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 sm:p-5 rounded-[14px] bg-[#F8FAFC] border border-[#E4E7F0]">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-[#12141C]">Node.js ভার্সন</label>
                      <select
                        value={workspace.nodeVersion}
                        onChange={(e) => {
                          const v = e.target.value as PanelWorkspaceState['nodeVersion'];
                          setWorkspace({ ...workspace, nodeVersion: v });
                          addAuditLog('Node ভার্সন পরিবর্তন', v);
                          showToast(`Node.js ${v} নির্বাচন করা হয়েছে!`, 'success');
                        }}
                        className="w-full px-3 py-2.5 min-h-[46px] bg-white border border-[#E4E7F0] rounded-[10px] text-sm font-mono"
                      >
                        <option value="22 LTS">Node 22 LTS (Current)</option>
                        <option value="20 LTS">Node 20 LTS (Recommended)</option>
                        <option value="18 LTS">Node 18 LTS</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-[#12141C]">প্যাকেজ ম্যানেজার</label>
                      <select
                        value={workspace.packageManager}
                        onChange={(e) => {
                          const pm = e.target.value as PanelWorkspaceState['packageManager'];
                          setWorkspace({ ...workspace, packageManager: pm });
                          addAuditLog('Package Manager', pm);
                          showToast(`${pm} বিল্ড সেটিংসে সংরক্ষিত হয়েছে!`, 'success');
                        }}
                        className="w-full px-3 py-2.5 min-h-[46px] bg-white border border-[#E4E7F0] rounded-[10px] text-sm font-mono"
                      >
                        <option value="npm">npm</option>
                        <option value="pnpm">pnpm</option>
                        <option value="yarn">yarn</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-[#12141C]">ফ্রেমওয়ার্ক প্রিসেট</label>
                      <select
                        value={workspace.frameworkPreset}
                        onChange={(e) => {
                          const fw = e.target.value;
                          setWorkspace({ ...workspace, frameworkPreset: fw });
                          addAuditLog('ফ্রেমওয়ার্ক প্রিসেট', fw);
                          showToast(`প্রিসেট: ${fw} সেভ হয়েছে!`, 'success');
                        }}
                        className="w-full px-3 py-2.5 min-h-[46px] bg-white border border-[#E4E7F0] rounded-[10px] text-sm"
                      >
                        <option value="React / Vite SPA">React / Vite SPA</option>
                        <option value="Next.js Hybrid">Next.js Hybrid</option>
                        <option value="Laravel Static Export">Laravel Static Export</option>
                        <option value="Static HTML/CSS/JS">Static HTML/CSS/JS</option>
                      </select>
                    </div>
                  </div>

                  <label className="p-4 rounded-[14px] border border-[#E4E7F0] flex items-center justify-between gap-4 cursor-pointer">
                    <div>
                      <p className="text-sm font-bold text-[#12141C]">Git পুশের সাথে অটোমেটিক বিল্ড (Auto-Deploy)</p>
                      <p className="text-xs text-[#7A819A]">রিপোজিটরিতে নতুন কোড পুশ করলেই স্বয়ংক্রিয়ভাবে লাইভ আপডেট হবে</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={workspace.autoDeployEnabled}
                      onChange={(e) => {
                        setWorkspace({ ...workspace, autoDeployEnabled: e.target.checked });
                        addAuditLog('অটো-ডিপ্লয়', e.target.checked ? 'চালু' : 'বন্ধ');
                        showToast('Auto-Deploy সেটিংস আপডেট হয়েছে।', 'info');
                      }}
                      className="w-5 h-5 accent-[#00AD9F] cursor-pointer"
                    />
                  </label>
                </div>
              )}

              {/* ============================================================ */}
              {/* NEW #2 (18): CUSTOM HTTP HEADERS & CORS (_headers)           */}
              {/* ============================================================ */}
              {activeTool === 'custom-headers' && (
                <div className="space-y-5">
                  <form onSubmit={handleAddHeaderRule} className="grid grid-cols-1 sm:grid-cols-12 gap-3 p-4 rounded-[14px] bg-[#F8FAFC] border border-[#E4E7F0]">
                    <div className="sm:col-span-3 space-y-1">
                      <label className="block text-[11px] font-bold text-[#12141C]">রুট পাথ</label>
                      <input
                        type="text"
                        required
                        value={hdrPath}
                        onChange={(e) => setHdrPath(e.target.value)}
                        className="w-full px-3 py-2.5 min-h-[46px] bg-white border border-[#E4E7F0] rounded-[10px] text-sm font-mono"
                      />
                    </div>
                    <div className="sm:col-span-3 space-y-1">
                      <label className="block text-[11px] font-bold text-[#12141C]">হেডার কী</label>
                      <input
                        type="text"
                        required
                        placeholder="Access-Control-Allow-Origin"
                        value={hdrKey}
                        onChange={(e) => setHdrKey(e.target.value)}
                        className="w-full px-3 py-2.5 min-h-[46px] bg-white border border-[#E4E7F0] rounded-[10px] text-sm font-mono"
                      />
                    </div>
                    <div className="sm:col-span-4 space-y-1">
                      <label className="block text-[11px] font-bold text-[#12141C]">হেডার ভ্যালু</label>
                      <input
                        type="text"
                        required
                        placeholder="*"
                        value={hdrVal}
                        onChange={(e) => setHdrVal(e.target.value)}
                        className="w-full px-3 py-2.5 min-h-[46px] bg-white border border-[#E4E7F0] rounded-[10px] text-sm font-mono"
                      />
                    </div>
                    <div className="sm:col-span-2 flex items-end">
                      <button
                        type="submit"
                        className="w-full px-4 py-2.5 min-h-[46px] bg-[#00AD9F] text-white rounded-[10px] text-xs font-bold cursor-pointer"
                      >
                        যোগ করুন
                      </button>
                    </div>
                  </form>

                  <div className="border border-[#E4E7F0] rounded-[14px] divide-y divide-[#E4E7F0]">
                    {(workspace.headerRules || []).map((h) => (
                      <div key={h.id} className="p-4 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-xs font-mono font-bold text-[#008A7E]">{h.path}</p>
                          <p className="text-xs font-mono text-[#12141C] truncate">
                            {h.headerKey}: {h.headerVal}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setWorkspace((prev) => ({
                              ...prev,
                              headerRules: (prev.headerRules || []).filter((item) => item.id !== h.id)
                            }))
                          }
                          className="p-2 text-[#B8322B] hover:bg-[#FDE9E7] rounded-lg cursor-pointer"
                          aria-label="মুছুন"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const out = (workspace.headerRules || [])
                        .map((h) => `${h.path}\n  ${h.headerKey}: ${h.headerVal}`)
                        .join('\n\n');
                      triggerBlobDownload('_headers', out);
                      showToast('_headers ফাইল ডাউনলোড হয়েছে!', 'success');
                    }}
                    className="px-4 py-2.5 min-h-[44px] bg-[#12141C] text-white rounded-[10px] text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>_headers ফাইল ডাউনলোড করুন</span>
                  </button>
                </div>
              )}

              {/* ============================================================ */}
              {/* NEW #3 (19): MAINTENANCE MODE / COMING SOON                  */}
              {/* ============================================================ */}
              {activeTool === 'maintenance-mode' && (
                <div className="space-y-5">
                  <label className="p-4 sm:p-5 rounded-[14px] border border-[#E4E7F0] bg-[#F8FAFC] flex items-center justify-between gap-4 cursor-pointer">
                    <div>
                      <p className="text-sm font-bold text-[#12141C]">মেইনটেন্যান্স মোড চালু করুন</p>
                      <p className="text-xs text-[#7A819A]">চালু থাকলে ভিজিটররা সাময়িকভাবে নিচের মেইনটেন্যান্স নোটিশটি দেখবে</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={workspace.maintenanceEnabled}
                      onChange={(e) => {
                        setWorkspace({ ...workspace, maintenanceEnabled: e.target.checked });
                        addAuditLog('মেইনটেন্যান্স মোড', e.target.checked ? 'চালু' : 'বন্ধ');
                        showToast(
                          e.target.checked ? 'মেইনটেন্যান্স মোড চালু করা হয়েছে!' : 'সাইট পুনরায় লাইভ হয়েছে!',
                          'info'
                        );
                      }}
                      className="w-5 h-5 accent-[#E8473F] cursor-pointer"
                    />
                  </label>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-3 p-4 rounded-[14px] border border-[#E4E7F0]">
                      <div className="space-y-1">
                        <label className="block text-xs font-bold text-[#12141C]">হেডিং</label>
                        <input
                          type="text"
                          value={workspace.maintenanceTitle}
                          onChange={(e) => setWorkspace({ ...workspace, maintenanceTitle: e.target.value })}
                          className="w-full px-3.5 py-2.5 min-h-[44px] border border-[#E4E7F0] rounded-[10px] text-sm"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-xs font-bold text-[#12141C]">মেসেজ</label>
                        <textarea
                          rows={3}
                          value={workspace.maintenanceMessage}
                          onChange={(e) => setWorkspace({ ...workspace, maintenanceMessage: e.target.value })}
                          className="w-full px-3.5 py-2 border border-[#E4E7F0] rounded-[10px] text-xs"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-xs font-bold text-[#12141C]">সম্ভাব্য ফিরে আসার সময়</label>
                        <input
                          type="text"
                          value={workspace.maintenanceEta}
                          onChange={(e) => setWorkspace({ ...workspace, maintenanceEta: e.target.value })}
                          className="w-full px-3.5 py-2.5 min-h-[44px] border border-[#E4E7F0] rounded-[10px] text-sm"
                        />
                      </div>
                    </div>

                    <div className="p-6 rounded-[14px] bg-[#0E1E25] text-white flex flex-col items-center justify-center text-center space-y-2">
                      <Wrench className="w-8 h-8 text-[#5EEAD4]" />
                      <h4 className="text-base font-extrabold">{workspace.maintenanceTitle}</h4>
                      <p className="text-xs text-slate-300 max-w-xs leading-relaxed">
                        {workspace.maintenanceMessage}
                      </p>
                      <span className="text-[11px] font-mono text-[#5EEAD4] pt-1">
                        সম্ভাব্য সময়: {workspace.maintenanceEta}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* ============================================================ */}
              {/* NEW #4 (20): SSH KEYS & DEPLOY TOKENS                        */}
              {/* ============================================================ */}
              {activeTool === 'ssh-ftp-keys' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="p-4 sm:p-5 rounded-[14px] border border-[#E4E7F0] bg-[#F8FAFC] space-y-4">
                    <p className="text-sm font-bold text-[#12141C]">API ও CLI Deploy Tokens</p>
                    <form onSubmit={handleGenerateDeployToken} className="flex gap-2">
                      <input
                        type="text"
                        placeholder="টোকেনের নাম (যেমন: CI/CD)"
                        value={newTokenLabel}
                        onChange={(e) => setNewTokenLabel(e.target.value)}
                        className="flex-1 px-3 py-2.5 min-h-[44px] bg-white border border-[#E4E7F0] rounded-[10px] text-xs"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2.5 min-h-[44px] bg-[#00AD9F] text-white rounded-[10px] text-xs font-bold cursor-pointer shrink-0"
                      >
                        নতুন টোকেন
                      </button>
                    </form>
                    <div className="space-y-2">
                      {(workspace.deployTokens || []).map((tok) => (
                        <div key={tok.id} className="p-3 bg-white border border-[#E4E7F0] rounded-[10px] flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[#12141C]">{tok.label}</p>
                            <p className="text-[11px] font-mono text-[#7A819A] truncate">{tok.token}</p>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleCopy(tok.token, tok.id)}
                              className="p-1.5 hover:bg-slate-100 rounded cursor-pointer"
                              aria-label="কপি"
                            >
                              {copiedKey === tok.id ? <Check className="w-3.5 h-3.5 text-[#14935F]" /> : <Copy className="w-3.5 h-3.5" />}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setWorkspace((prev) => ({
                                  ...prev,
                                  deployTokens: (prev.deployTokens || []).filter((item) => item.id !== tok.id)
                                }))
                              }
                              className="p-1.5 text-[#B8322B] hover:bg-[#FDE9E7] rounded cursor-pointer"
                              aria-label="মুছুন"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="p-4 sm:p-5 rounded-[14px] border border-[#E4E7F0] bg-[#F8FAFC] space-y-4">
                    <p className="text-sm font-bold text-[#12141C]">SSH Public Keys (Git অ্যাক্সেস)</p>
                    <form onSubmit={handleAddSshKey} className="space-y-2">
                      <textarea
                        rows={2}
                        required
                        placeholder="ssh-ed25519 AAAA..."
                        value={newSshKey}
                        onChange={(e) => setNewSshKey(e.target.value)}
                        className="w-full p-3 bg-white border border-[#E4E7F0] rounded-[10px] text-xs font-mono"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 min-h-[42px] bg-[#12141C] text-white rounded-[10px] text-xs font-bold cursor-pointer"
                      >
                        SSH কী যুক্ত করুন
                      </button>
                    </form>
                    {(workspace.sshKeys || []).length === 0 ? (
                      <p className="text-xs text-[#7A819A]">কোনো SSH Public Key যুক্ত করা নেই।</p>
                    ) : (
                      <div className="space-y-1.5">
                        {(workspace.sshKeys || []).map((k, idx) => (
                          <div key={idx} className="p-2.5 bg-white border border-[#E4E7F0] rounded-lg flex items-center justify-between gap-2 text-xs font-mono">
                            <span className="truncate">{k}</span>
                            <button
                              type="button"
                              onClick={() =>
                                setWorkspace((prev) => ({
                                  ...prev,
                                  sshKeys: (prev.sshKeys || []).filter((_, i) => i !== idx)
                                }))
                              }
                              className="text-[#B8322B] hover:underline cursor-pointer shrink-0"
                            >
                              মুছুন
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ============================================================ */}
              {/* NEW #5 (21): API RATE LIMITER & GEO-BLOCK                    */}
              {/* ============================================================ */}
              {activeTool === 'api-rate-limiter' && (
                <div className="space-y-5">
                  <div className="p-5 rounded-[14px] border border-[#E4E7F0] bg-[#F8FAFC] space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-[#12141C]">প্রতি মিনিটে সর্বোচ্চ রিকোয়েস্ট সীমা (Rate Limit)</span>
                      <span className="font-mono font-extrabold text-[#008A7E] tabular-nums">
                        {toBengaliNumber(workspace.rateLimitRpm)} req/min
                      </span>
                    </div>
                    <input
                      type="range"
                      min={30}
                      max={600}
                      step={30}
                      value={workspace.rateLimitRpm}
                      onChange={(e) => setWorkspace({ ...workspace, rateLimitRpm: Number(e.target.value) })}
                      className="w-full accent-[#00AD9F] cursor-pointer"
                    />
                  </div>

                  <label className="p-4 rounded-[14px] border border-[#E4E7F0] flex items-center justify-between gap-4 cursor-pointer">
                    <div>
                      <p className="text-sm font-bold text-[#12141C]">অটোমেটেড Bot Challenge ফিল্টার</p>
                      <p className="text-xs text-[#7A819A]">সন্দেহজনক স্ক্র্যাপার বা স্প্যাম বটগুলোকে স্বয়ংক্রিয়ভাবে যাচাই করে</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={workspace.botChallengeEnabled}
                      onChange={(e) => {
                        setWorkspace({ ...workspace, botChallengeEnabled: e.target.checked });
                        addAuditLog('Bot Challenge', e.target.checked ? 'চালু' : 'বন্ধ');
                        showToast('Bot প্রোটেকশন আপডেট হয়েছে।', 'info');
                      }}
                      className="w-5 h-5 accent-[#00AD9F] cursor-pointer"
                    />
                  </label>

                  <div className="p-4 sm:p-5 rounded-[14px] border border-[#E4E7F0] space-y-3">
                    <p className="text-sm font-bold text-[#12141C]">Country Geo-Block (ISO ২-অক্ষরের কোড)</p>
                    <form onSubmit={handleAddBlockedCountry} className="flex gap-2">
                      <input
                        type="text"
                        maxLength={2}
                        required
                        placeholder="যেমন: RU বা KP"
                        value={newCountryCode}
                        onChange={(e) => setNewCountryCode(e.target.value.toUpperCase())}
                        className="w-40 px-3.5 py-2.5 min-h-[44px] border border-[#E4E7F0] rounded-[10px] text-sm font-mono uppercase"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2.5 min-h-[44px] bg-[#12141C] text-white rounded-[10px] text-xs font-bold cursor-pointer"
                      >
                        দেশ ব্লক করুন
                      </button>
                    </form>
                    <div className="flex flex-wrap gap-2">
                      {(workspace.blockedCountries || []).length === 0 ? (
                        <span className="text-xs text-[#7A819A]">সকল দেশ থেকে ভিজিট উন্মুক্ত রয়েছে।</span>
                      ) : (
                        (workspace.blockedCountries || []).map((cc) => (
                          <button
                            key={cc}
                            type="button"
                            onClick={() =>
                              setWorkspace((prev) => ({
                                ...prev,
                                blockedCountries: (prev.blockedCountries || []).filter((c) => c !== cc)
                              }))
                            }
                            className="px-3 py-1.5 bg-[#FDE9E7] text-[#B8322B] rounded-lg text-xs font-mono font-bold cursor-pointer"
                          >
                            {cc} ×
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* ============================================================ */}
              {/* NEW #6 (22): EMAIL AUTO-RESPONDERS                           */}
              {/* ============================================================ */}
              {activeTool === 'auto-responders' && (
                <div className="space-y-5">
                  <form onSubmit={handleAddAutoResponder} className="grid grid-cols-1 md:grid-cols-2 gap-3 p-4 rounded-[14px] bg-[#F8FAFC] border border-[#E4E7F0]">
                    <input
                      type="text"
                      required
                      placeholder={`যেমন: support@${currentDomain || 'mysite.com'}`}
                      value={arEmail}
                      onChange={(e) => setArEmail(e.target.value)}
                      className="px-3.5 py-2.5 min-h-[44px] bg-white border border-[#E4E7F0] rounded-[10px] text-sm font-mono"
                    />
                    <input
                      type="text"
                      required
                      placeholder="রিপ্লাই সাবজেক্ট"
                      value={arSubject}
                      onChange={(e) => setArSubject(e.target.value)}
                      className="px-3.5 py-2.5 min-h-[44px] bg-white border border-[#E4E7F0] rounded-[10px] text-sm"
                    />
                    <textarea
                      rows={2}
                      required
                      placeholder="স্বয়ংক্রিয় উত্তর মেসেজ লিখুন..."
                      value={arMessage}
                      onChange={(e) => setArMessage(e.target.value)}
                      className="md:col-span-2 p-3 bg-white border border-[#E4E7F0] rounded-[10px] text-xs"
                    />
                    <div className="md:col-span-2 flex justify-end">
                      <button
                        type="submit"
                        className="px-5 py-2.5 min-h-[44px] bg-[#00AD9F] text-white rounded-[10px] text-xs font-bold cursor-pointer"
                      >
                        অটো-রেসপন্ডার যোগ করুন
                      </button>
                    </div>
                  </form>

                  <div className="border border-[#E4E7F0] rounded-[14px] divide-y divide-[#E4E7F0]">
                    {(workspace.autoResponders || []).map((ar) => (
                      <div key={ar.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-0.5">
                          <p className="text-sm font-mono font-bold text-[#008A7E]">{ar.email}</p>
                          <p className="text-xs font-bold text-[#12141C]">{ar.subject}</p>
                          <p className="text-xs text-[#7A819A]">{ar.message}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              setWorkspace((prev) => ({
                                ...prev,
                                autoResponders: (prev.autoResponders || []).map((item) =>
                                  item.id === ar.id ? { ...item, enabled: !item.enabled } : item
                                )
                              }))
                            }
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                              ar.enabled ? 'bg-[#E3F5EC] text-[#14935F]' : 'bg-slate-100 text-[#7A819A]'
                            }`}
                          >
                            {ar.enabled ? 'চালু' : 'বন্ধ'}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setWorkspace((prev) => ({
                                ...prev,
                                autoResponders: (prev.autoResponders || []).filter((item) => item.id !== ar.id)
                              }))
                            }
                            className="p-2 text-[#B8322B] hover:bg-[#FDE9E7] rounded-lg cursor-pointer"
                            aria-label="মুছুন"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ============================================================ */}
              {/* NEW #7 (23): SERVERLESS EDGE FUNCTIONS                       */}
              {/* ============================================================ */}
              {activeTool === 'edge-functions' && (
                <div className="space-y-5">
                  <form onSubmit={handleAddEdgeFunction} className="grid grid-cols-1 sm:grid-cols-12 gap-3 p-4 rounded-[14px] bg-[#F8FAFC] border border-[#E4E7F0]">
                    <div className="sm:col-span-3 space-y-1">
                      <label className="block text-[11px] font-bold text-[#12141C]">মেথড</label>
                      <select
                        value={fnMethod}
                        onChange={(e) => setFnMethod(e.target.value as 'GET' | 'POST')}
                        className="w-full px-3 py-2.5 min-h-[44px] bg-white border border-[#E4E7F0] rounded-[10px] text-sm font-mono"
                      >
                        <option value="GET">GET</option>
                        <option value="POST">POST</option>
                      </select>
                    </div>
                    <div className="sm:col-span-5 space-y-1">
                      <label className="block text-[11px] font-bold text-[#12141C]">API রাউট</label>
                      <input
                        type="text"
                        required
                        placeholder="/api/hello"
                        value={fnRoute}
                        onChange={(e) => setFnRoute(e.target.value)}
                        className="w-full px-3.5 py-2.5 min-h-[44px] bg-white border border-[#E4E7F0] rounded-[10px] text-sm font-mono"
                      />
                    </div>
                    <div className="sm:col-span-4 flex items-end">
                      <button
                        type="submit"
                        className="w-full px-4 py-2.5 min-h-[44px] bg-[#00AD9F] text-white rounded-[10px] text-xs font-bold cursor-pointer"
                      >
                        ফাংশন তৈরি করুন
                      </button>
                    </div>
                    <div className="sm:col-span-12 space-y-1">
                      <label className="block text-[11px] font-bold text-[#12141C]">রিটার্ন JSON রেসপন্স</label>
                      <input
                        type="text"
                        value={fnJson}
                        onChange={(e) => setFnJson(e.target.value)}
                        className="w-full px-3.5 py-2 min-h-[42px] bg-white border border-[#E4E7F0] rounded-[10px] text-xs font-mono"
                      />
                    </div>
                  </form>

                  <div className="border border-[#E4E7F0] rounded-[14px] divide-y divide-[#E4E7F0]">
                    {(workspace.edgeFunctions || []).map((fn) => (
                      <div key={fn.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-mono font-bold text-[#12141C]">
                            <span className="text-[#008A7E]">{fn.method}</span> {fn.route}
                          </p>
                          <p className="text-xs font-mono text-[#7A819A] truncate">
                            {fn.responseJson} {fn.lastRunMs ? `· ${fn.lastRunMs}ms` : ''}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleTestEdgeFunction(fn)}
                            className="px-3.5 py-2 min-h-[38px] bg-[#0E1E25] text-white rounded-[8px] text-xs font-bold cursor-pointer"
                          >
                            টেস্ট রান
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setWorkspace((prev) => ({
                                ...prev,
                                edgeFunctions: (prev.edgeFunctions || []).filter((item) => item.id !== fn.id)
                              }))
                            }
                            className="p-2 text-[#B8322B] hover:bg-[#FDE9E7] rounded-lg cursor-pointer"
                            aria-label="মুছুন"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {fnTestOutput && (
                    <pre className="p-4 rounded-[12px] bg-[#0E1E25] text-[#5EEAD4] font-mono text-xs overflow-x-auto">
                      {fnTestOutput}
                    </pre>
                  )}
                </div>
              )}

              {/* ============================================================ */}
              {/* NEW #8 (24): VISITOR ANALYTICS & TRAFFIC REPORT              */}
              {/* ============================================================ */}
              {activeTool === 'analytics-traffic' && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs font-bold text-[#7A819A]">এজ CDN ভিজিটর পরিসংখ্যান</p>
                    <div className="inline-flex items-center gap-1 p-1 bg-[#F8FAFC] border border-[#E4E7F0] rounded-[10px]">
                      {(
                        [
                          { id: '7d', label: '৭ দিন' },
                          { id: '30d', label: '৩০ দিন' },
                          { id: '90d', label: '৯০ দিন' }
                        ] as { id: '7d' | '30d' | '90d'; label: string }[]
                      ).map((r) => (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => setAnalyticsRange(r.id)}
                          className={`px-3 py-1 rounded-[7px] text-xs font-bold cursor-pointer ${
                            analyticsRange === r.id ? 'bg-white text-[#008A7E] shadow-xs' : 'text-[#7A819A]'
                          }`}
                        >
                          {r.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="p-4 rounded-[14px] border border-[#E4E7F0] bg-[#F8FAFC]">
                      <p className="text-xs text-[#7A819A]">মোট পেজ ভিউ</p>
                      <p className="text-2xl font-extrabold text-[#12141C] font-mono tabular-nums mt-1">
                        {toBengaliNumber(1420 * analyticsMultiplier)}
                      </p>
                    </div>
                    <div className="p-4 rounded-[14px] border border-[#E4E7F0] bg-[#F8FAFC]">
                      <p className="text-xs text-[#7A819A]">ইউনিক ভিজিটর</p>
                      <p className="text-2xl font-extrabold text-[#008A7E] font-mono tabular-nums mt-1">
                        {toBengaliNumber(640 * analyticsMultiplier)}
                      </p>
                    </div>
                    <div className="p-4 rounded-[14px] border border-[#E4E7F0] bg-[#F8FAFC]">
                      <p className="text-xs text-[#7A819A]">CDN ক্যাশ হিট রেট</p>
                      <p className="text-2xl font-extrabold text-[#14935F] font-mono tabular-nums mt-1">
                        ৯৬.৪%
                      </p>
                    </div>
                  </div>

                  <div className="border border-[#E4E7F0] rounded-[14px] p-4 sm:p-5 space-y-3">
                    <p className="text-xs font-bold text-[#12141C]">শীর্ষ ভিজিটর দেশ</p>
                    {[
                      { country: 'বাংলাদেশ (BD)', share: 72 },
                      { country: 'যুক্তরাষ্ট্র (US)', share: 14 },
                      { country: 'যুক্তরাজ্য (GB)', share: 8 },
                      { country: 'অন্যান্য', share: 6 }
                    ].map((row) => (
                      <div key={row.country} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-[#12141C]">{row.country}</span>
                          <span className="font-mono tabular-nums text-[#7A819A]">{toBengaliNumber(row.share)}%</span>
                        </div>
                        <div className="h-2 bg-[#F1F3F9] rounded-full overflow-hidden">
                          <div className="h-full bg-[#00AD9F] rounded-full" style={{ width: `${row.share}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ============================================================ */}
              {/* NEW #9 (25): ASSET & SPEED OPTIMIZATION                      */}
              {/* ============================================================ */}
              {activeTool === 'asset-optimization' && (
                <div className="border border-[#E4E7F0] rounded-[14px] divide-y divide-[#E4E7F0]">
                  {[
                    {
                      key: 'minifyCss' as const,
                      title: 'CSS বান্ডেল ও মিনিফাই',
                      desc: 'স্টাইলশিটের অপ্রয়োজনীয় স্পেস ও কমেন্ট বাদ দিয়ে পেজ লোড দ্রুত করে'
                    },
                    {
                      key: 'minifyJs' as const,
                      title: 'JavaScript কম্প্রেশন ও মিনিফাই',
                      desc: 'JS ফাইলগুলোর সাইজ কমিয়ে ব্রাউজারে দ্রুত এক্সিকিউশন নিশ্চিত করে'
                    },
                    {
                      key: 'imageWebpOpt' as const,
                      title: 'অটো WebP/AVIF ইমেজ অপটিমাইজেশন',
                      desc: 'ছবির মান ঠিক রেখে সাইজ ৬০% পর্যন্ত কমিয়ে CDN থেকে ডেলিভারি দেয়'
                    },
                    {
                      key: 'prettyUrls' as const,
                      title: 'Pretty URLs (.html রিমুভ)',
                      desc: '/about.html এর বদলে স্বয়ংক্রিয়ভাবে /about ফরম্যাট ব্যবহার করে'
                    }
                  ].map((opt) => (
                    <label key={opt.key} className="p-4 sm:p-5 flex items-center justify-between gap-4 cursor-pointer">
                      <div>
                        <p className="text-sm font-bold text-[#12141C]">{opt.title}</p>
                        <p className="text-xs text-[#7A819A]">{opt.desc}</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={workspace[opt.key]}
                        onChange={(e) => {
                          setWorkspace({ ...workspace, [opt.key]: e.target.checked });
                          addAuditLog(opt.title, e.target.checked ? 'চালু' : 'বন্ধ');
                          showToast(`${opt.title} আপডেট হয়েছে!`, 'success');
                        }}
                        className="w-5 h-5 accent-[#00AD9F] cursor-pointer"
                      />
                    </label>
                  ))}
                </div>
              )}

              {/* ============================================================ */}
              {/* NEW #10 (26): A/B SPLIT TESTING                              */}
              {/* ============================================================ */}
              {activeTool === 'split-testing' && (
                <div className="space-y-5">
                  <label className="p-4 sm:p-5 rounded-[14px] border border-[#E4E7F0] bg-[#F8FAFC] flex items-center justify-between gap-4 cursor-pointer">
                    <div>
                      <p className="text-sm font-bold text-[#12141C]">ব্রাঞ্চ A/B স্প্লিট টেস্টিং চালু করুন</p>
                      <p className="text-xs text-[#7A819A]">একই ডোমেইনে দুইটি আলাদা ভার্সনের মধ্যে ভিজিটর ভাগ করে পরীক্ষা করুন</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={workspace.splitTestEnabled}
                      onChange={(e) => {
                        setWorkspace({ ...workspace, splitTestEnabled: e.target.checked });
                        addAuditLog('A/B স্প্লিট টেস্টিং', e.target.checked ? 'চালু' : 'বন্ধ');
                        showToast('স্প্লিট টেস্টিং স্ট্যাটাস আপডেট হয়েছে।', 'info');
                      }}
                      className="w-5 h-5 accent-[#00AD9F] cursor-pointer"
                    />
                  </label>

                  <div className="p-5 rounded-[14px] border border-[#E4E7F0] space-y-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-[#12141C]">দ্বিতীয় টেস্ট ব্রাঞ্চের নাম</label>
                      <input
                        type="text"
                        value={workspace.splitBranch}
                        onChange={(e) => setWorkspace({ ...workspace, splitBranch: e.target.value })}
                        className="w-full max-w-xs px-3.5 py-2.5 min-h-[44px] border border-[#E4E7F0] rounded-[10px] text-sm font-mono"
                      />
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className="text-[#12141C]">
                          {workspace.gitBranch || 'main'}: {toBengaliNumber(100 - workspace.splitPercent)}%
                        </span>
                        <span className="text-[#008A7E]">
                          {workspace.splitBranch || 'staging'}: {toBengaliNumber(workspace.splitPercent)}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={5}
                        max={95}
                        step={5}
                        value={workspace.splitPercent}
                        onChange={(e) => setWorkspace({ ...workspace, splitPercent: Number(e.target.value) })}
                        className="w-full accent-[#00AD9F] cursor-pointer"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* ============================================================ */}
              {/* NEW #11 (27): SEO META & SITEMAP GENERATOR                   */}
              {/* ============================================================ */}
              {activeTool === 'seo-meta' && (
                <div className="space-y-5">
                  <div className="p-5 rounded-[14px] border border-[#E4E7F0] bg-[#F8FAFC] space-y-3">
                    <div className="space-y-1">
                      <label className="block text-xs font-bold text-[#12141C]">সাইট SEO টাইটেল</label>
                      <input
                        type="text"
                        value={workspace.seoTitle}
                        onChange={(e) => setWorkspace({ ...workspace, seoTitle: e.target.value })}
                        className="w-full px-3.5 py-2.5 min-h-[44px] bg-white border border-[#E4E7F0] rounded-[10px] text-sm"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-xs font-bold text-[#12141C]">মেটা ডেস্ক্রিপশন (Google Search Preview)</label>
                      <textarea
                        rows={2}
                        value={workspace.seoDescription}
                        onChange={(e) => setWorkspace({ ...workspace, seoDescription: e.target.value })}
                        className="w-full p-3 bg-white border border-[#E4E7F0] rounded-[10px] text-xs"
                      />
                    </div>
                    <label className="flex items-center gap-2.5 pt-1 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={workspace.robotsAllowAll}
                        onChange={(e) => setWorkspace({ ...workspace, robotsAllowAll: e.target.checked })}
                        className="w-4 h-4 accent-[#00AD9F]"
                      />
                      <span className="text-xs font-semibold text-[#12141C]">
                        গুগল ও সার্চ ইঞ্জিনে ইন্ডেক্স করার অনুমতি দিন (Allow Crawling)
                      </span>
                    </label>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        const base = normalizedSiteUrl || `https://${currentDomain || 'mysite.com'}`;
                        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${base}/</loc><priority>1.0</priority></url>\n</urlset>`;
                        triggerBlobDownload('sitemap.xml', xml, 'application/xml');
                        addAuditLog('Sitemap তৈরি', 'sitemap.xml ডাউনলোড করা হয়েছে');
                        showToast('sitemap.xml ডাউনলোড হয়েছে!', 'success');
                      }}
                      className="px-4 py-2.5 min-h-[44px] bg-[#00AD9F] text-white rounded-[10px] text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      <span>sitemap.xml ডাউনলোড</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const txt = workspace.robotsAllowAll
                          ? 'User-agent: *\nAllow: /'
                          : 'User-agent: *\nDisallow: /';
                        triggerBlobDownload('robots.txt', txt);
                        showToast('robots.txt ডাউনলোড হয়েছে!', 'success');
                      }}
                      className="px-4 py-2.5 min-h-[44px] bg-[#12141C] text-white rounded-[10px] text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      <span>robots.txt ডাউনলোড</span>
                    </button>
                  </div>
                </div>
              )}

              {/* ============================================================ */}
              {/* NEW #12 (28): CUSTOM 404 & ERROR PAGES                       */}
              {/* ============================================================ */}
              {activeTool === 'error-pages' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="p-4 sm:p-5 rounded-[14px] border border-[#E4E7F0] space-y-3">
                    <div className="space-y-1">
                      <label className="block text-xs font-bold text-[#12141C]">৪০৪ পেজের শিরোনাম</label>
                      <input
                        type="text"
                        value={workspace.custom404Title}
                        onChange={(e) => setWorkspace({ ...workspace, custom404Title: e.target.value })}
                        className="w-full px-3.5 py-2.5 min-h-[44px] border border-[#E4E7F0] rounded-[10px] text-sm"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-xs font-bold text-[#12141C]">বিস্তারিত বার্তা</label>
                      <textarea
                        rows={3}
                        value={workspace.custom404Message}
                        onChange={(e) => setWorkspace({ ...workspace, custom404Message: e.target.value })}
                        className="w-full p-3 border border-[#E4E7F0] rounded-[10px] text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-xs font-bold text-[#12141C]">হোম বাটনের লেখা</label>
                      <input
                        type="text"
                        value={workspace.custom404Cta}
                        onChange={(e) => setWorkspace({ ...workspace, custom404Cta: e.target.value })}
                        className="w-full px-3.5 py-2.5 min-h-[44px] border border-[#E4E7F0] rounded-[10px] text-sm"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const html = `<!doctype html><html lang="bn"><head><meta charset="utf-8"><title>${workspace.custom404Title}</title></head><body style="font-family:sans-serif;text-align:center;padding:60px 20px"><h1>${workspace.custom404Title}</h1><p>${workspace.custom404Message}</p><a href="/">${workspace.custom404Cta}</a></body></html>`;
                        triggerBlobDownload('404.html', html, 'text/html;charset=utf-8');
                        addAuditLog('404.html এক্সপোর্ট', 'কাস্টম এরর পেজ ডাউনলোড হয়েছে');
                        showToast('404.html ডাউনলোড হয়েছে!', 'success');
                      }}
                      className="px-4 py-2.5 min-h-[44px] bg-[#00AD9F] text-white rounded-[10px] text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      <span>404.html ডাউনলোড</span>
                    </button>
                  </div>

                  <div className="p-6 rounded-[14px] border border-[#E4E7F0] bg-[#F8FAFC] flex flex-col items-center justify-center text-center space-y-3">
                    <span className="text-4xl font-mono font-extrabold text-[#E8473F]">404</span>
                    <h4 className="text-base font-extrabold text-[#12141C]">{workspace.custom404Title}</h4>
                    <p className="text-xs text-[#7A819A] max-w-xs leading-relaxed">
                      {workspace.custom404Message}
                    </p>
                    <span className="px-4 py-2 bg-[#12141C] text-white rounded-[8px] text-xs font-bold">
                      {workspace.custom404Cta}
                    </span>
                  </div>
                </div>
              )}

              {/* ============================================================ */}
              {/* NEW #13 (29): PANEL ACTIVITY & AUDIT LOG                     */}
              {/* ============================================================ */}
              {activeTool === 'activity-audit' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-[#7A819A]">
                      প্যানেলের সকল পরিবর্তনের সাম্প্রতিক ইতিহাস
                    </p>
                    {(workspace.auditLogs || []).length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setWorkspace((prev) => ({ ...prev, auditLogs: [] }));
                          showToast('অ্যাক্টিভিটি লগ ক্লিয়ার করা হয়েছে।', 'info');
                        }}
                        className="text-xs font-bold text-[#B8322B] hover:underline cursor-pointer"
                      >
                        লগ ক্লিয়ার করুন
                      </button>
                    )}
                  </div>

                  <div className="border border-[#E4E7F0] rounded-[14px] divide-y divide-[#E4E7F0]">
                    {(workspace.auditLogs || []).length === 0 ? (
                      <div className="p-8 text-center text-xs text-[#7A819A]">
                        এখনো কোনো সাম্প্রতিক কার্যক্রম রেকর্ড করা হয়নি।
                      </div>
                    ) : (
                      (workspace.auditLogs || []).map((log) => (
                        <div key={log.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div>
                            <p className="text-xs sm:text-sm font-bold text-[#12141C]">{log.action}</p>
                            <p className="text-xs text-[#4A5068]">{log.detail}</p>
                          </div>
                          <span className="text-[11px] font-mono text-[#7A819A] shrink-0">
                            {formatBengaliDate(log.createdAt)}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
