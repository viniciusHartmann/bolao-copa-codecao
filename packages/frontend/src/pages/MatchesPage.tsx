import { useEffect, useState } from 'react';
import { Card, Tag, Typography, Button, Space, Spin, Empty, Collapse } from 'antd';
import { CalendarOutlined, ReloadOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import api from '../services/api';
import { Match, MatchResult } from '../types';

const { Title, Text } = Typography;

const resultLabels: Record<MatchResult, string> = {
  TEAM1: 'Time 1 vence',
  TEAM2: 'Time 2 vence',
  DRAW: 'Empate',
};

const statusColors: Record<string, string> = {
  SCHEDULED: 'blue',
  IN_PROGRESS: 'orange',
  FINISHED: 'green',
};

const statusLabels: Record<string, string> = {
  SCHEDULED: 'Agendada',
  IN_PROGRESS: 'Em andamento',
  FINISHED: 'Finalizada',
};

// Mapeamento do prefixo do ID para nome do grupo
const groupLabels: Record<string, string> = {
  'ga': 'Grupo A', 'gb': 'Grupo B', 'gc': 'Grupo C', 'gd': 'Grupo D',
  'ge': 'Grupo E', 'gf': 'Grupo F', 'gg': 'Grupo G', 'gh': 'Grupo H',
  'gi': 'Grupo I', 'gj': 'Grupo J', 'gk': 'Grupo K', 'gl': 'Grupo L',
};

const MatchesPage = () => {
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);

  const loadMatches = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/matches');
      setMatches(data.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadMatches(); }, []);

  // Agrupar partidas por grupo (prefixo do ID: ga, gb, etc.)
  const groupedMatches = matches.reduce<Record<string, Match[]>>((acc, match) => {
    const prefix = match.id.substring(0, 2);
    const label = groupLabels[prefix] || match.stage || 'Outras';
    if (!acc[label]) acc[label] = [];
    acc[label].push(match);
    return acc;
  }, {});

  // Ordenar grupos alfabeticamente
  const sortedGroups = Object.entries(groupedMatches).sort(([a], [b]) => a.localeCompare(b));

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}><Spin size="large" /></div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <Title level={2} style={{ margin: 0 }}>Partidas - Copa do Mundo 2026</Title>
        <Button icon={<ReloadOutlined />} onClick={loadMatches}>
          Atualizar
        </Button>
      </div>

      {matches.length === 0 ? (
        <Empty description="Nenhuma partida encontrada. Reinicie o servidor para carregar os jogos." />
      ) : (
        <Collapse
          defaultActiveKey={sortedGroups.slice(0, 4).map(([key]) => key)}
          items={sortedGroups.map(([groupName, groupMatches]) => ({
            key: groupName,
            label: (
              <Space>
                <Text strong style={{ fontSize: 15 }}>{groupName}</Text>
                <Tag color="geekblue">{groupMatches.length} jogos</Tag>
              </Space>
            ),
            children: (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
                {groupMatches.sort((a, b) => new Date(a.matchDate).getTime() - new Date(b.matchDate).getTime()).map((match) => (
                  <Card
                    key={match.id}
                    size="small"
                    style={{ borderLeft: `3px solid ${match.status === 'SCHEDULED' ? '#1890ff' : match.status === 'IN_PROGRESS' ? '#fa8c16' : '#52c41a'}` }}
                  >
                    <div style={{ textAlign: 'center' }}>
                      <Tag color={statusColors[match.status]} style={{ marginBottom: 8 }}>{statusLabels[match.status]}</Tag>
                      <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center', marginBottom: 8 }}>
                        <div style={{ textAlign: 'center', flex: 1 }}>
                          {match.flag1 && <span style={{ fontSize: 28, display: 'block' }}>{match.flag1}</span>}
                          <Text strong style={{ fontSize: 13 }}>{match.team1}</Text>
                        </div>
                        <Text type="secondary" style={{ fontSize: 18, margin: '0 8px' }}>vs</Text>
                        <div style={{ textAlign: 'center', flex: 1 }}>
                          {match.flag2 && <span style={{ fontSize: 28, display: 'block' }}>{match.flag2}</span>}
                          <Text strong style={{ fontSize: 13 }}>{match.team2}</Text>
                        </div>
                      </div>
                      <Space size={4} wrap>
                        <Text type="secondary" style={{ fontSize: 12 }}>
                          <CalendarOutlined /> {dayjs(match.matchDate).format('DD/MM/YYYY HH:mm')}
                        </Text>
                        {match.result && (
                          <Tag color="green">{resultLabels[match.result]}</Tag>
                        )}
                      </Space>
                    </div>
                  </Card>
                ))}
              </div>
            ),
          }))}
        />
      )}
    </div>
  );
};

export default MatchesPage;
