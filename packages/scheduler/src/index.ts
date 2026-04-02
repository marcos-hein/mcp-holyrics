export type PendingJob = {
  id: string;
  toolName: string;
  runAt: string;
};

export const listPendingJobs = (): PendingJob[] => [];
