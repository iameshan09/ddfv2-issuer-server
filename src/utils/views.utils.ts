import { Types } from 'mongoose';
import { DigitalWizardIssueMode } from 'src/common/enums/digital_wizard_issue_mode.enum';

const getTaskView = (
  issueMode: DigitalWizardIssueMode,
  wizardId: Types.ObjectId | string,
  docId: Types.ObjectId | string,
) => {
  return `/dashboard/jobs/types/${issueMode}/${wizardId}/task/${docId}`;
};

const getJobView = (
  issueMode: DigitalWizardIssueMode,
  wizardId: Types.ObjectId | string,
) => {
  return `/dashboard/jobs/types/${issueMode}/${wizardId}`;
};

const getInternalUserVerificationView = (token: string) => {
  return `/internal-user/email/verification/${token}`;
};

const getExternalUserVerificationView = (token: string) => {
  return `/external-user/email/verification/${token}`;
};

const getInternalUserOnboardView = (token: string) => {
  return `/onboard/${token}`;
};

const getExternalUserOnboardView = (token: string) => {
  return `/onboard/${token}`;
};

const getDocView = (docId: Types.ObjectId | string) => {
  return `/dashboard/vault/${docId}`;
};

const getWizardViewForCreator = (wizardId: Types.ObjectId | string) => {
  return `/dashboard/workflows/${wizardId}`;
};

const getExternalUserJobsView = (token: string) => {
  return `/public/job/${token}`
}

export {
  getTaskView,
  getJobView,
  getInternalUserVerificationView,
  getExternalUserVerificationView,
  getInternalUserOnboardView,
  getExternalUserOnboardView,
  getDocView,
  getWizardViewForCreator,
  getExternalUserJobsView,
};
