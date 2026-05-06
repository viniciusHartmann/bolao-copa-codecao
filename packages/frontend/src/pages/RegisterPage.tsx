import { useState } from 'react';
import { Form, Input, Button, Card, Typography, Divider, Alert } from 'antd';
import { UserOutlined, LockOutlined, SmileOutlined } from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const { Title, Text } = Typography;

const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onFinish = async (values: {
    name: string;
    nickname: string;
    password: string;
  }) => {
    setLoading(true);
    setError(null);
    try {
      await register(values.name, values.nickname, values.password);
      navigate('/dashboard');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
        'Erro ao criar conta';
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
      <Card style={{ width: 460, boxShadow: '0 8px 40px rgba(0,0,0,0.25)' }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontSize: 48 }}>⚽</div>
          <Title level={2} style={{ margin: 0, color: '#006633' }}>
            Criar Conta
          </Title>
          <Text type="secondary">Junte-se ao bolão!</Text>
        </div>

        {error && <Alert message={error} type="error" showIcon style={{ marginBottom: 16 }} />}

        <Form layout="vertical" onFinish={onFinish} size="large">
          <Form.Item
            name="name"
            label="Nome completo"
            rules={[{ required: true, message: 'Informe seu nome' }, { min: 2 }]}
          >
            <Input prefix={<UserOutlined />} placeholder="Seu nome" />
          </Form.Item>
          <Form.Item
            name="nickname"
            label="Apelido (Nick)"
            rules={[
              { required: true, message: 'Informe um apelido' },
              { min: 3, message: 'Mínimo 3 caracteres' },
              { max: 20, message: 'Máximo 20 caracteres' },
              { pattern: /^[a-zA-Z0-9_]+$/, message: 'Apenas letras, números e _' },
            ]}
          >
            <Input prefix={<SmileOutlined />} placeholder="seu_nick" />
          </Form.Item>
          <Form.Item
            name="password"
            label="Senha"
            rules={[{ required: true, message: 'Informe uma senha' }, { min: 6, message: 'Mínimo 6 caracteres' }]}
          >
            <Input.Password prefix={<LockOutlined />} placeholder="Mínimo 6 caracteres" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block loading={loading} style={{ background: '#006633' }}>
            Criar conta
          </Button>
        </Form>

        <Divider />
        <Text>
          Já tem conta?{' '}
          <Link to="/login" style={{ color: '#006633', fontWeight: 600 }}>
            Fazer login
          </Link>
        </Text>
      </Card>
    </div>
  );
};

export default RegisterPage;
