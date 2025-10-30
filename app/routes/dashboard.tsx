import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Skeleton } from '../components/ui/skeleton';
import { 
  Bot, 
  Globe, 
  MessageSquare, 
  Activity,
  TrendingUp,
  Users,
  Settings,
  BarChart3,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'lucide-react';
import { useOverviewData } from '../hooks/api/useOverview';
import { TenantProtectedRoute } from '../components/TenantProtectedRoute';
import { createMetaByKey } from '../lib/utils/page-titles';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from '../components/ui/chart';
import type { ChartConfig } from '../components/ui/chart';

export const meta = createMetaByKey('DASHBOARD');

// Metric Card Component
interface MetricCardProps {
  title: string;
  value: string | number;
  description?: string;
  icon: React.ReactNode;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  status?: 'success' | 'warning' | 'error' | 'neutral';
  loading?: boolean;
}

function MetricCard({ title, value, description, icon, trend, status = 'neutral', loading }: MetricCardProps) {
  if (loading) {
    return (
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-4" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-8 w-16 mb-2" />
          <Skeleton className="h-3 w-32" />
        </CardContent>
      </Card>
    );
  }

  const statusColors = {
    success: 'text-green-600',
    warning: 'text-yellow-600', 
    error: 'text-red-600',
    neutral: 'text-muted-foreground'
  };

  const statusIcons = {
    success: <CheckCircle className="h-4 w-4 text-green-600" />,
    warning: <AlertCircle className="h-4 w-4 text-yellow-600" />,
    error: <XCircle className="h-4 w-4 text-red-600" />,
    neutral: null
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <div className="flex items-center space-x-2">
          {icon}
          {statusIcons[status]}
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {description && (
          <p className="text-xs text-muted-foreground mt-1">{description}</p>
        )}
        {trend && (
          <div className="flex items-center space-x-1 mt-2">
            <TrendingUp className={`h-3 w-3 ${trend.isPositive ? 'text-green-600' : 'text-red-600'}`} />
            <span className={`text-xs ${trend.isPositive ? 'text-green-600' : 'text-red-600'}`}>
              {trend.isPositive ? '+' : ''}{trend.value}%
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// Platform Status Component
interface PlatformStatusProps {
  name: string;
  enabled: boolean;
  icon: React.ReactNode;
}

function PlatformStatus({ name, enabled, icon }: PlatformStatusProps) {
  return (
    <div className="flex items-center justify-between p-3 border rounded-lg">
      <div className="flex items-center space-x-3">
        {icon}
        <span className="text-sm font-medium">{name}</span>
      </div>
      <Badge variant={enabled ? 'default' : 'secondary'}>
        {enabled ? 'Connected' : 'Disconnected'}
      </Badge>
    </div>
  );
}

// Chart configuration for shadcn/ui charts
const conversationChartConfig = {
  conversations_started: {
    label: "Conversations Started",
    color: "hsl(var(--chart-1))",
  },
  conversations_resolved: {
    label: "Conversations Resolved", 
    color: "hsl(var(--chart-2))",
  },
} satisfies ChartConfig;

const platformChartConfig = {
  connected: {
    label: "Connected",
    color: "hsl(var(--chart-1))",
  },
  disconnected: {
    label: "Disconnected",
    color: "hsl(var(--chart-2))",
  },
} satisfies ChartConfig;

function DashboardContent() {
  const { metrics, trends, isLoading, error, refetch } = useOverviewData();

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <XCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Failed to load dashboard data</h3>
            <p className="text-muted-foreground mb-4">
              There was an error loading the dashboard data. Please try again.
            </p>
            <Button onClick={() => refetch()} variant="outline">
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">
            Monitor your AI assistant performance and system health
          </p>
        </div>
        <Button onClick={() => refetch()} variant="outline" size="sm">
          <Activity className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="Active Agents"
          value={metrics?.agents.active ?? 0}
          description={`${metrics?.agents.total ?? 0} total agents`}
          icon={<Bot className="h-4 w-4" />}
          status={metrics?.agents.active && metrics.agents.active > 0 ? 'success' : 'warning'}
          loading={isLoading}
        />
        
        <MetricCard
          title="Connected Platforms"
          value={metrics?.platforms.connected ?? 0}
          description={`${metrics?.platforms.total ?? 0} total platforms`}
          icon={<Globe className="h-4 w-4" />}
          status={metrics?.platforms.connected && metrics.platforms.connected > 0 ? 'success' : 'warning'}
          loading={isLoading}
        />
        
        <MetricCard
          title="Messages Today"
          value={metrics?.messages.total_today ?? 0}
          description={`${Math.round((metrics?.messages.resolution_rate ?? 0) * 100)}% resolution rate`}
          icon={<MessageSquare className="h-4 w-4" />}
          status={metrics?.messages.total_today && metrics.messages.total_today > 0 ? 'success' : 'neutral'}
          loading={isLoading}
        />
        
        <MetricCard
          title="System Health"
          value={metrics?.system_health.overall_status || 'unknown'}
          description="All systems operational"
          icon={<Activity className="h-4 w-4" />}
          status={metrics?.system_health.overall_status === 'healthy' ? 'success' : 'error'}
          loading={isLoading}
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Conversation Trends Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Conversation Trends</CardTitle>
            <CardDescription>
              Daily conversation activity over the last 7 days
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="h-64 flex items-center justify-center">
                <Skeleton className="h-full w-full" />
              </div>
            ) : trends && trends.length > 0 ? (
              <ChartContainer config={conversationChartConfig} className="h-[250px]">
                <LineChart data={trends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="date" 
                    tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  />
                  <YAxis />
                  <ChartTooltip 
                    content={<ChartTooltipContent />}
                    labelFormatter={(value) => new Date(value).toLocaleDateString('en-US', { 
                      weekday: 'long', 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="conversations_started" 
                    stroke="var(--color-conversations_started)" 
                    strokeWidth={2}
                    name="conversations_started"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="conversations_resolved" 
                    stroke="var(--color-conversations_resolved)" 
                    strokeWidth={2}
                    name="conversations_resolved"
                  />
                </LineChart>
              </ChartContainer>
            ) : (
              <div className="h-64 flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <BarChart3 className="h-12 w-12 mx-auto mb-4" />
                  <p>No conversation data available</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Platform Activity Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Platform Activity</CardTitle>
            <CardDescription>
              Platform connection status and activity
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="h-64 flex items-center justify-center">
                <Skeleton className="h-full w-full" />
              </div>
            ) : (
              <div className="space-y-4">
                {/* Platform Status Grid */}
                <div className="grid grid-cols-2 gap-4">
                  <PlatformStatus
                    name="Web Chat"
                    enabled={metrics?.platforms.webchat_enabled || false}
                    icon={<Globe className="h-5 w-5" />}
                  />
                  <PlatformStatus
                    name="WhatsApp"
                    enabled={metrics?.platforms.whatsapp_enabled || false}
                    icon={<MessageSquare className="h-5 w-5" />}
                  />
                  <PlatformStatus
                    name="Instagram"
                    enabled={metrics?.platforms.instagram_enabled || false}
                    icon={<Users className="h-5 w-5" />}
                  />
                  <PlatformStatus
                    name="Messenger"
                    enabled={metrics?.platforms.messenger_enabled || false}
                    icon={<MessageSquare className="h-5 w-5" />}
                  />
                </div>
                
                {/* Platform Distribution Pie Chart */}
                <div className="mt-6">
                  <h4 className="text-sm font-medium mb-3">Platform Distribution</h4>
                  <ChartContainer config={platformChartConfig} className="h-[150px]">
                    <PieChart>
                      <Pie
                        data={[
                          { name: 'connected', value: metrics?.platforms.connected || 0, fill: 'var(--color-connected)' },
                          { name: 'disconnected', value: (metrics?.platforms.total || 0) - (metrics?.platforms.connected || 0), fill: 'var(--color-disconnected)' }
                        ]}
                        cx="50%"
                        cy="50%"
                        innerRadius={40}
                        outerRadius={60}
                        dataKey="value"
                      >
                        {[
                          { name: 'connected', value: metrics?.platforms.connected || 0, fill: 'var(--color-connected)' },
                          { name: 'disconnected', value: (metrics?.platforms.total || 0) - (metrics?.platforms.connected || 0), fill: 'var(--color-disconnected)' }
                        ].map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                      </Pie>
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <ChartLegend content={<ChartLegendContent />} />
                    </PieChart>
                  </ChartContainer>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>
            Latest system events and user actions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Activity Items */}
            <div className="space-y-3">
              <div className="flex items-center space-x-3 p-3 border rounded-lg">
                <div className="p-2 bg-green-100 rounded-full">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium">Webchat platform connected</p>
                  <p className="text-xs text-muted-foreground">2 minutes ago</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3 p-3 border rounded-lg">
                <div className="p-2 bg-blue-100 rounded-full">
                  <Bot className="h-4 w-4 text-blue-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium">AI Agent "Customer Support" created</p>
                  <p className="text-xs text-muted-foreground">1 hour ago</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3 p-3 border rounded-lg">
                <div className="p-2 bg-purple-100 rounded-full">
                  <MessageSquare className="h-4 w-4 text-purple-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium">5 new conversations started</p>
                  <p className="text-xs text-muted-foreground">3 hours ago</p>
                </div>
              </div>
            </div>
            
            {/* View All Activity Button */}
            <div className="pt-4 border-t">
              <Button variant="outline" className="w-full">
                View All Activity
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function Dashboard() {
  return (
    <TenantProtectedRoute allowedStates={['has_tenants', 'has_tenants_needs_onboarding']}>
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <DashboardContent />
        </div>
      </div>
    </TenantProtectedRoute>
  );
}