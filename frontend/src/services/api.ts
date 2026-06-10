const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api/v1';

async function fetchWithAuth(endpoint: string, options: RequestInit = {}) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  
  const headers = new Headers(options.headers || {});
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  
  // Set JSON headers if sending JSON
  if (options.body && !(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let errorDetail = 'API Request failed';
    try {
      const errorJson = await response.json();
      errorDetail = errorJson.detail || errorDetail;
    } catch {
      // Ignore if not json
    }
    throw new Error(errorDetail);
  }

  return response;
}

export const api = {
  // Auth
  async register(data: any) {
    const res = await fetchWithAuth('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async login(formData: URLSearchParams) {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: formData.toString(),
    });

    if (!response.ok) {
      let errDetail = 'Login failed';
      try {
        const errJson = await response.json();
        errDetail = errJson.detail || errDetail;
      } catch {}
      throw new Error(errDetail);
    }
    return response.json();
  },

  async getMe() {
    const res = await fetchWithAuth('/auth/me');
    return res.json();
  },

  async getAuditLogs() {
    const res = await fetchWithAuth('/auth/audit-logs');
    return res.json();
  },

  // Predictions
  async predict(diseaseType: string, inputs: any) {
    const res = await fetchWithAuth('/predictions/predict', {
      method: 'POST',
      body: JSON.stringify({ disease_type: diseaseType, inputs }),
    });
    return res.json();
  },

  async getHistory() {
    const res = await fetchWithAuth('/predictions/history');
    return res.json();
  },

  async getPredictionDetail(id: number) {
    const res = await fetchWithAuth(`/predictions/history/${id}`);
    return res.json();
  },

  async scanMedicalReport(formData: FormData) {
    const res = await fetchWithAuth('/predictions/scan-report', {
      method: 'POST',
      body: formData,
    });
    return res.json();
  },

  // Analytics
  async getDashboardMetrics() {
    const res = await fetchWithAuth('/analytics/dashboard-metrics');
    return res.json();
  },

  async getModelPerformance(diseaseType: string) {
    const res = await fetchWithAuth(`/analytics/model-performance/${diseaseType}`);
    return res.json();
  },

  // Assistant
  async chat(message: string, predictionId?: number) {
    const res = await fetchWithAuth('/assistant/chat', {
      method: 'POST',
      body: JSON.stringify({ message, prediction_id: predictionId }),
    });
    return res.json();
  },

  // Reports
  getPdfReportUrl(predictionId: number) {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    return `${API_BASE_URL}/reports/pdf/${predictionId}?token=${token}`; // or fetched directly
  },

  async downloadPdfReport(predictionId: number) {
    const res = await fetchWithAuth(`/reports/pdf/${predictionId}`);
    return res.blob();
  },

  async downloadExcelHistory() {
    const res = await fetchWithAuth('/reports/excel/export');
    return res.blob();
  }
};
