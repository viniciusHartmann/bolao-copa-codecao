import { useState } from 'react';
import { Form, Input, Button, Card, Typography, Divider, Alert } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const { Title, Text } = Typography;

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onFinish = async (values: { nickname: string; password: string }) => {
    setLoading(true);
    setError(null);
    try {
      await login(values.nickname, values.password);
      navigate('/dashboard');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
        'Erro ao fazer login';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #006633 0%, #004d26 50%, #003319 100%)',
      }}
    >
      <Card style={{ width: 420, boxShadow: '0 8px 40px rgba(0,0,0,0.25)' }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontSize: 48 }}>🏆</div>
          <Title level={2} style={{ margin: 0, color: '#006633' }}>
            Bolão Copa
          </Title>
          <Text type="secondary">Bem-vindo de volta!</Text>
        </div>

        {error && <Alert message={error} type="error" showIcon style={{ marginBottom: 16 }} />}

        <Form layout="vertical" onFinish={onFinish} size="large">
          <Form.Item
            name="nickname"
            rules={[{ required: true, message: 'Informe seu apelido' }]}
          >
            <Input prefix={<UserOutlined />} placeholder="Apelido (nick)" />
          </Form.Item>
          <Form.Item
            name="password"
            rules={[{ required: true, message: 'Informe sua senha' }]}
          >
            <Input.Password prefix={<LockOutlined />} placeholder="Senha" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block loading={loading} style={{ background: '#006633' }}>
            Entrar
          </Button>
        </Form>

        <Divider />
        <Text>
          Não tem conta?{' '}
          <Link to="/register" style={{ color: '#006633', fontWeight: 600 }}>
            Cadastre-se
          </Link>
        </Text>
      </Card>
    </div>
  );
};

export default LoginPage;
