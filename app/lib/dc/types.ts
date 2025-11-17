export interface DCState {
  is_running: boolean;
  current_cycle_start: string | null;
  sends_today: number;
  last_send_at: string | null;
  last_error: string | null;
  updated_at: string;
}

export interface DCSendRecord {
  id: string;
  fid: number;
  message: string;
  idempotency_key: string;
  sent_at: string;
  success: boolean;
  error_message: string | null;
  retry_count: number;
}

export interface SendResult {
  success: boolean;
  error?: string;
  retries: number;
}
