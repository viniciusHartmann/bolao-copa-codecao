import { useEffect, useState } from 'react';
import {
  Card, Button, Modal, Form, Input, List, Tag, Typography,
  Space, Divider, message, Tooltip, Row, Col,
} from 'antd';
import {
  PlusOutlined, LoginOutlined, TeamOutlined, CopyOutlined, TrophyOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Group } from '../types';

const { Title, Text } = Typography;

const GroupsPage = () => {
  const navigate = useNavigate();
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [joinOpen, setJoinOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [createForm] = Form.useForm();
  const [joinForm] = Form.useForm();

  const loadGroups = async () => {
    try {
      const { data } = await api.get('/groups');
      setGroups(data.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadGroups(); }, []);

  const handleCreate = async (values: { name: string; description?: string }) => {
    setSubmitting(true);
    try {
      await api.post('/groups', values);
      message.success('Grupo criado com sucesso!');
      setCreateOpen(false);
      createForm.resetFields();
      loadGroups();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Erro ao criar grupo';
      message.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleJoin = async (values: { code: string }) => {
    setSubmitting(true);
    try {
      const { data } = await api.post('/groups/join', { code: values.code.toUpperCase() });
      message.success(data.data.message);
      setJoinOpen(false);
      joinForm.resetFields();
      loadGroups();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Erro ao entrar no grupo';
      message.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    message.success('Código copiado!');
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <Title level={2} style={{ margin: 0 }}>Meus Grupos</Title>
        <Space>
          <Button icon={<LoginOutlined />} onClick={() => setJoinOpen(true)}>
            Entrar com código
          </Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreateOpen(true)} style={{ background: '#006633' }}>
            Criar Grupo
          </Button>
        </Space>
      </div>

      {!loading && groups.length === 0 ? (
        <Card>
          <div style={{ textAlign: 'center', padding: 48 }}>
            <TeamOutlined style={{ fontSize: 48, color: '#d9d9d9' }} />
            <Title level={4} style={{ marginTop: 16, color: '#8c8c8c' }}>
              Nenhum grupo ainda
            </Title>
            <Text type="secondary">Crie um grupo ou entre com um código de convite</Text>
          </div>
        </Card>
      ) : (
        <Row gutter={[16, 16]}>
          {groups.map((group) => (
            <Col xs={24} sm={12} lg={8} key={group.id}>
              <Card
                hoverable
                actions={[
                  <Button key="view" type="link" onClick={() => navigate(`/groups/${group.id}`)}>
                    Ver grupo
                  </Button>,
                  <Button key="ranking" type="link" icon={<TrophyOutlined />} onClick={() => navigate(`/ranking/${group.id}`)}>
                    Ranking
                  </Button>,
                ]}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <Title level={4} style={{ margin: 0 }}>{group.name}</Title>
                    {group.isOwner && <Tag color="gold">Dono</Tag>}
                  </div>
                  {group.description && (
                    <Text type="secondary" style={{ display: 'block', marginTop: 4 }}>
                      {group.description}
                    </Text>
                  )}
                  <Divider style={{ margin: '12px 0' }} />
                  <Space direction="vertical" style={{ width: '100%' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Text type="secondary"><TeamOutlined /> {group._count?.members ?? 0} membros</Text>
                      <Text strong style={{ color: '#006633' }}>{group.totalPoints ?? 0} pts</Text>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Text type="secondary" style={{ fontSize: 12 }}>Código:</Text>
                      <Tag color="blue" style={{ fontFamily: 'monospace', fontSize: 14, letterSpacing: 1 }}>
                        {group.code}
                      </Tag>
                      <Tooltip title="Copiar código">
                        <Button size="small" icon={<CopyOutlined />} onClick={() => copyCode(group.code)} />
                      </Tooltip>
                    </div>
                  </Space>
                </div>
              </Card>
            </Col>
          ))}
        </Row>
      )}

      {/* Modal Criar Grupo */}
      <Modal
        title="Criar novo grupo"
        open={createOpen}
        onCancel={() => setCreateOpen(false)}
        footer={null}
      >
        <Form form={createForm} layout="vertical" onFinish={handleCreate} style={{ marginTop: 16 }}>
          <Form.Item
            name="name"
            label="Nome do grupo"
            rules={[{ required: true, message: 'Informe o nome' }, { min: 3 }]}
          >
            <Input placeholder="Ex: Os Craques da Firma" />
          </Form.Item>
          <Form.Item name="description" label="Descrição (opcional)">
            <Input.TextArea placeholder="Describe seu grupo..." rows={3} />
          </Form.Item>
          <Button type="primary" htmlType="submit" block loading={submitting} style={{ background: '#006633' }}>
            Criar Grupo
          </Button>
        </Form>
      </Modal>

      {/* Modal Entrar no Grupo */}
      <Modal
        title="Entrar em um grupo"
        open={joinOpen}
        onCancel={() => setJoinOpen(false)}
        footer={null}
      >
        <Form form={joinForm} layout="vertical" onFinish={handleJoin} style={{ marginTop: 16 }}>
          <Form.Item
            name="code"
            label="Código do grupo"
            rules={[{ required: true, message: 'Informe o código' }, { len: 8, message: 'O código tem 8 caracteres' }]}
          >
            <Input
              placeholder="Ex: ABCD1234"
              style={{ fontFamily: 'monospace', letterSpacing: 2, fontSize: 16 }}
              maxLength={8}
            />
          </Form.Item>
          <Button type="primary" htmlType="submit" block loading={submitting} style={{ background: '#006633' }}>
            Entrar no Grupo
          </Button>
        </Form>
      </Modal>
    </div>
  );
};

export default GroupsPage;
