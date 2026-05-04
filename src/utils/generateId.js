import { customAlphabet } from 'nanoid';

// Loại bỏ các ký tự đặc biệt (_ và -) để tương thích 100% với các hệ thống thanh toán ngân hàng và URL.
const nanoid = customAlphabet('0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz', 12);

export const generateId = () => nanoid();
