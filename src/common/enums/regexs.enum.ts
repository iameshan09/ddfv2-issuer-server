export const CommonRegexes = {
    StrongPassword: /^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[^\w\s]).{8,30}$/,
    NIC: /^([0-9]{9}[x|X|v|V]|[0-9]{12})$/m,
};