/**
 * Webchat API Service
 * 
 * This module provides API functions for webchat-specific operations
 * including enabling, disabling, configuring, and managing webchat settings.
 */

import { apiClient } from './client';

// Types for webchat API
export interface WebchatConfig {
  welcome_message?: string;
  theme?: {
    primary_color?: string;
    secondary_color?: string;
  };
  features?: {
    file_upload?: boolean;
    typing_indicator?: boolean;
    read_receipts?: boolean;
  };
  branding?: {
    logo?: string | null;
    colors?: {
      primary?: string;
    };
    title?: string;
  };
  settings?: {
    auto_open?: boolean;
    show_typing_indicator?: boolean;
    enable_sound?: boolean;
  };
}

export interface WebchatEnableRequest {
  enabled: boolean;
  config?: WebchatConfig;
  agent_id?: string;
}

export interface WebchatStatusResponse {
  enabled: boolean;
  status: string;
  config?: WebchatConfig;
  agent_id?: string | null;
  last_connected?: string | null;
}

export interface WebchatConfigResponse {
  success: boolean;
  message: string;
  config?: WebchatConfig;
}

/**
 * Get webchat status and configuration
 */
export async function getWebchatStatus(): Promise<WebchatStatusResponse> {
  const response = await apiClient.get<WebchatStatusResponse>('/web-chat/status');
  return response;
}

/**
 * Enable or disable webchat with optional configuration
 */
export async function enableWebchat(
  request: WebchatEnableRequest
): Promise<WebchatConfigResponse> {
  const response = await apiClient.post<WebchatConfigResponse>(
    '/web-chat/enable',
    request
  );
  return response;
}

/**
 * Update webchat configuration
 */
export async function updateWebchatConfig(
  config: WebchatConfig
): Promise<WebchatConfigResponse> {
  const response = await apiClient.put<WebchatConfigResponse>(
    '/web-chat/config',
    config
  );
  return response;
}

/**
 * Assign an agent to webchat
 */
export async function assignWebchatAgent(
  agentId: string
): Promise<WebchatConfigResponse> {
  const response = await apiClient.put<WebchatConfigResponse>(
    `/web-chat/agent?agent_id=${agentId}`
  );
  return response;
}

/**
 * Unassign agent from webchat
 */
export async function unassignWebchatAgent(): Promise<WebchatConfigResponse> {
  const response = await apiClient.delete<WebchatConfigResponse>('/web-chat/agent');
  return response;
}

/**
 * Webchat API service object with all methods
 */
export const webchatApi = {
  getWebchatStatus,
  enableWebchat,
  updateWebchatConfig,
  assignWebchatAgent,
  unassignWebchatAgent
};
