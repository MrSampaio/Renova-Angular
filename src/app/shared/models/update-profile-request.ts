export interface UpdateProfileRequest {
  name: string;
  email: string;
  phone?: string;
  currentPassword?: string;
  newPassword?: string;
}