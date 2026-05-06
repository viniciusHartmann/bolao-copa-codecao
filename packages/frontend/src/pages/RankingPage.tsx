import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Card, Table, Tag, Typography, Button, Spin, Space, Avatar, Badge,
} from 'antd';
import {
  ArrowLeftOutlined, TrophyOutlined, ThunderboltOutlined,
  SafetyOutlined, UserSwitchOutlined, CrownOutlined,
} from '@ant-design/icons';
import api from '../services/api';
import { RankingEntry } from '../types';

const { Title, Text } = Typography;

const medalColors = ['#faad14', '#bfbfbf', '#cd7f32'];
const medalIcons = ['🥇', '🥈', '🥉'];

const RankingPage = () => {
  const { groupId } = useParams<{ groupId: string }>();
  const navigate = useNavigate();
  const [ranking, setRanking] = useState<RankingEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [groupName, setGroupName] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const [rankingRes, groupRes] = await Promise.all([
          api.get(`/ranking/group/${groupId}`),
          api.get(`/groups/${groupId}`),
        ]);
        setRanking(rankingRes.data.data);
        setGroupName(groupRes.data.data.name);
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
    {
      title: 'Pos.',
      dataIndex: 'position',
      width: 70,
      render: (pos: number) => (
        <div style={{ textAlign: 'center' }}>
          {pos <= 3 ? (
            <span style={{ fontSize: 20 }}>{medalIcons[pos - 1]}</span>
          ) : (
            <Text strong style={{ color: '#8c8c8c' }}>{pos}º</Text>
          )}
        </div>
      ),
    },
    {
      title: 'Participante',
      render: (_: unknown, entry: RankingEntry) => (
        <Space>
          <Avatar
            style={{
              background: entry.position <= 3 ? medalColors[entry.position - 1] : '#006633',
            }}
          >
            {entry.name.charAt(0).toUpperCase()}
          </Avatar>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Text strong>{entry.name}</Text>
              {entry.isMe && <Badge status="processing" text={<Text style={{ fontSize: 11, color: '#006633' }}>Você</Text>} />}
            </div>
            <Text type="secondary" style={{ fontSize: 12 }}>@{entry.nickname}</Text>
          </div>
        </Space>
      ),
    },
    {
      title: 'Cartas Usadas',
      render: (_: unknown, entry: RankingEntry) => (
        <Space>
          <ThunderboltOutlined
            title="Dobro"
            style={{ color: entry.usedDoubleCard ? '#f6a623' : '#d9d9d9', fontSize: 18 }}
          />
          <SafetyOutlined
            title="Passar"
            style={{ color: entry.usedPassCard ? '#0bb5d8' : '#d9d9d9', fontSize: 18 }}
          />
          <UserSwitchOutlined
            title="Acompanhar"
            style={{ color: entry.usedFollowCard ? '#9b59b6' : '#d9d9d9', fontSize: 18 }}
          />
        </Space>
      ),
    },
    {
      title: 'Pontuação',
      dataIndex: 'totalPoints',
      render: (pts: number) => (
        <Tag
          color={pts > 0 ? 'green' : pts < 0 ? 'red' : 'default'}
          style={{ fontSize: 16, padding: '4px 14px', fontWeight: 700 }}
        >
          {pts > 0 ? '+' : ''}{pts} pts
        </Tag>
      ),
    },
  ];

  const leader = ranking[0];

  return (
    <div>
      <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(`/groups/${groupId}`)} style={{ marginBottom: 16 }}>
        Voltar ao Grupo
      </Button>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
        <TrophyOutlined style={{ fontSize: 32, color: '#faad14' }} />
        <div>
          <Title level={2} style={{ margin: 0 }}>Ranking</Title>
          <Text type="secondary">{groupName}</Text>
        </div>
      </div>

      {leader && (
        <Card
          style={{
            marginBottom: 24,
            background: 'linear-gradient(135deg, #fffbe6 0%, #fff7e6 100%)',
            border: '2px solid #faad14',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <CrownOutlined style={{ fontSize: 40, color: '#faad14' }} />
            <div>
              <Title level={4} style={{ margin: 0, color: '#7d3e00' }}>
                🏆 Líder atual: {leader.name}
              </Title>
              <Text type="secondary">@{leader.nickname} • {leader.totalPoints} pontos</Text>
            </div>
          </div>
        </Card>
      )}

      <Card>
        <Table
          dataSource={ranking}
          columns={columns}
          rowKey="userId"
          pagination={false}
          rowClassName={(entry) => (entry.isMe ? 'ranking-me' : '')}
          size="middle"
        />
      </Card>
    </div>
  );
};

export default RankingPage;
