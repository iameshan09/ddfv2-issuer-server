const BASE_USER_FIELD_SELECTION_V1 = 'firstName lastName email ext_ref';
const BASE_USER_FIELD_SELECTION_V2 =
  'firstName lastName email nicVerification signer ext_ref';

const BASE_USER_OR_DUMMY_SIGNER_FIELD_SELECTION =
  'firstName lastName email nicVerification signer name signature_src';

const SIGNER_FIELD_SELECTION_V1 = 'signature_src';

export {
  BASE_USER_FIELD_SELECTION_V1,
  BASE_USER_FIELD_SELECTION_V2,
  BASE_USER_OR_DUMMY_SIGNER_FIELD_SELECTION,
  SIGNER_FIELD_SELECTION_V1,
};
