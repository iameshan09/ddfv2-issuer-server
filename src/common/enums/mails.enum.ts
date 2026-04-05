enum MailSubjectEnum {
  INTERNAL_USER_ONBOARD = "You're Invited to Join Our Platform",
  WIZARD_FLOW_STARTED_ACK = "You're in a workflow",
  WIZARD_ACTION_REQUIRED = "It's your move in the document flow",
  EXTERNAL_USER_ONBOARD = "You're Invited to Join Our Platform",
  NEW_DOC_OWNER_ACK = 'New document has been issued',
  FINAL_REVIEWER_ACTION_REQUIRED = 'Final Review Required',
  NEW_DOC_CREATOR_ACK = 'New document has been issued from your workflow',
  NEW_DOC_FLOW_USERS_ACK = 'New document has been issued from your workflow',
  WIZARD_ACTION_REQUIRED_COMBINED = 'Action Required for Multiple Documents',
  FINAL_REVIEWER_ACTION_REQUIRED_COMBINED = 'Final Review Required for Multiple Documents',
  NEW_DOC_CREATOR_ACK_COMBINED = 'Multiple Documents Issued from Your Workflow',
  NEW_DOC_FLOW_USERS_ACK_COMBINED = 'Multiple Documents Issued from Your Workflow',
}

enum MailTemplateEnum {
  INTERNAL_USER_ONBOARD = 'internal_onboard',
  WIZARD_FLOW_STARTED_ACK = 'wizard_flow_started_ack',
  WIZARD_ACTION_REQUIRED = 'wizard_action_required',
  EXTERNAL_USER_ONBOARD = 'external_onboard',
  NEW_DOC_OWNER_ACK = 'new_doc_owner_ack',
  FINAL_REVIEWER_ACTION_REQUIRED = 'final_reviewer_action_required',
  NEW_DOC_CREATOR_ACK = 'new_doc_creator_ack',
  NEW_DOC_FLOW_USERS_ACK = 'new_doc_flow_users_ack',
  WIZARD_ACTION_REQUIRED_COMBINED = 'wizard_action_required_combined',
  FINAL_REVIEWER_ACTION_REQUIRED_COMBINED = 'final_reviewer_action_required_combined',
  NEW_DOC_CREATOR_ACK_COMBINED = 'new_doc_creator_ack_combined',
  NEW_DOC_FLOW_USERS_ACK_COMBINED = 'new_doc_flow_users_ack_combined',
}

export { MailSubjectEnum, MailTemplateEnum };
