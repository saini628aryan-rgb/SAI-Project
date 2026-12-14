import React from 'react';
import { Form, Input, Button, message } from 'antd';
import { LockOutlined } from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import axios from 'axios';
import AuthPageLayout from '../components/AuthPageLayout';

const ChangePasswordForm = () => {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const token = useSelector((state) => state.auth.token);

  const handleSubmit = async (values) => {
    if (values.newPassword !== values.confirmPassword) {
      form.setFields([
        {
          name: 'confirmPassword',
          errors: ['The new password and confirmation password do not match!'],
        },
      ]);
      return;
    }

    if (values.newPassword.length < 7) {
      form.setFields([
        {
          name: 'newPassword',
          errors: ['The new password must contain at least 7 characters!'],
        },
      ]);
      return;
    }

    if (!token) {
      message.error('Please log in before changing your password.');
      navigate('/login');
      return;
    }

    const { oldPassword, newPassword } = values;

    try {
      await axios.post(
        '/master/changePassword',
        { oldPassword, newPassword },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      message.success('Password changed successfully.');
      navigate('/');
    } catch (error) {
      message.error(
        error?.response?.data?.message ||
        'Unable to change password. Please check your current password and try again.'
      );
    }
  };

  return (
    <AuthPageLayout>
      <Form
        form={form}
        name="change_password"
        onFinish={handleSubmit}
        size="large"
        layout="vertical"
      >
        <Form.Item
          name="oldPassword"
          label="Current Password"
          rules={[{ required: true, message: 'Please input your current password!' }]}
        >
          <Input.Password prefix={<LockOutlined />} placeholder="Current password" />
        </Form.Item>

        <Form.Item
          name="newPassword"
          label="New Password"
          rules={[{ required: true, message: 'Please input your new password!' }]}
        >
          <Input.Password prefix={<LockOutlined />} placeholder="New password" />
        </Form.Item>

        <Form.Item
          name="confirmPassword"
          label="Confirm New Password"
          dependencies={['newPassword']}
          rules={[
            { required: true, message: 'Please confirm your new password!' },
          ]}
        >
          <Input.Password prefix={<LockOutlined />} placeholder="Confirm new password" />
        </Form.Item>

        <Form.Item>
          <Button type="primary" htmlType="submit" style={{ width: '100%' }}>
            Change Password
          </Button>
        </Form.Item>

        <Link to="/">Return to Dashboard</Link>
      </Form>
    </AuthPageLayout>
  );
};

export default ChangePasswordForm;