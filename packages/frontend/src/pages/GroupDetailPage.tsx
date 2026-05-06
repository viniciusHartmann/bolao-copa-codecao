import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Card, Table, Tag, Typography, Button, Spin, Space, Tooltip,
} from 'antd';
import {
  ArrowLeftOutlined, TrophyOutlined, ThunderboltOutlined,
  SafetyOutlined, UserSwitchOutlined,
} from '@ant-design/icons';
import api from '../services/api';
import { Group, GroupMember } from '../types';

const { Title, Text } = Typography;

const cardIcons: Record<string, React.ReactNode> = {
  usedDoubleCard: <ThunderboltOutlined style={{ color: '#f6a623' }} />,
  usedPassCard: <SafetyOutlined style={{ color: '#0bb5d8' }} />,
  usedFollowCard: <UserSwitchOutlined style={{ color: '#9b59b6' }} />,
};

const GroupDetailPage = () => {
  const { groupId } = useParams<{ groupId: string }>();
  const navigate = useNavigate();
  const [group, setGroup] = useState<Group | null>(null);
  const [members, setMembers] = useState<GroupMember[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [groupRes, membersRes] = await Promise.all([
          api.get(`/groups/${groupId}`),
          api.get(`/groups/${groupId}/members`),
        ]);
        setGroup(groupRes.data.data);
        setMembers(membersRes.data.data);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [groupId]);

  if (loading) {
    return <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}><Spin size="large" /></div>;
  }

  const columns = [
    { title: 'Pos.', render: (_: unknown, __: GroupMember, i: number) => i + 1, width: 60 },
    {
      title: 'Participante',
      render: (_: unknown, m: GroupMember) => (
        <Space>
          <Text strong>{m.user.name}</Text>
          <Text type="secondary">@{m.user.nickname}</Text>
        </Space>
      ),
    },
    {
      title: 'Cartas Especiais',
      render: (_: unknown, m: GroupMember) => (
        <Space>
          <Tooltip title="Dobro">
            <span style={{ opacity: m.usedDoubleCard ? 0.3 : 1 }}>{cardIcons.usedDoubleCard}</span>
          </Tooltip>
          <Tooltip title="Passar">
            <span style={{ opacity: m.usedPassCard ? 0.3 : 1 }}>{cardIcons.usedPassCard}</span>
          </Tooltip>
          <Tooltip title="Acompanhar">
            <span style={{ opacity: m.usedFollowCard ? 0.3 : 1 }}>{cardIcons.usedFollowCard}</span>
          </Tooltip>
        </Space>
      ),
    },
    {
      title: 'Pontos',
      dataIndex: 'totalPoints',
      render: (pts: number) => <Tag color={pts >= 0 ? 'green' : 'red'}>{pts} pts</Tag>,
      sorter: (a: GroupMember, b: GroupMember) => b.totalPoints - a.totalPoints,
    },
  ];

  return (
    <div>
      <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/groups')} style={{ marginBottom: 16 }}>
        Voltar
      </Button>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div>
          <Title level={2} style={{ margin: 0 }}>{group?.name}</Title>
          {group?.description && <Text type="secondary">{group.description}</Text>}
        </div>
        <Button
          type="primary"
          icon={<TrophyOutlined />}
          onClick={() => navigate(`/ranking/${groupId}`)}
          style={{ background: '#006633' }}
        >
          Ver Ranking
        </Button>
      </div>

      <Card title={`Participantes (${members.length})`}>
        <Table
          dataSource={members}
          columns={columns}
          rowKey="id"
          pagination={false}
          size="middle"
        />
      </Card>
    </div>
  );
};

export default GroupDetailPage;
