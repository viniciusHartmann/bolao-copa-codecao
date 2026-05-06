import { useEffect, useState } from 'react';
import { Row, Col, Card, Statistic, Typography, Button, List, Tag, Spin } from 'antd';
import {
  TrophyOutlined,
  TeamOutlined,
  ThunderboltOutlined,
  CalendarOutlined,
  ArrowRightOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import { Group, Match } from '../types';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

const DashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [groups, setGroups] = useState<Group[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [groupsRes, matchesRes] = await Promise.all([
          api.get('/groups'),
          api.get('/matches'),
        ]);
        setGroups(groupsRes.data.data);
        setMatches(matchesRes.data.data.slice(0, 5));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const upcomingMatches = matches.filter((m) => m.status === 'SCHEDULED');

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div>
      <Title level={2}>
        Olá, {user?.name}! 👋
      </Title>
      <Text type="secondary" style={{ fontSize: 16 }}>
        Bem-vindo ao seu bolão da Copa do Mundo
      </Text>

      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Grupos"
              value={groups.length}
              prefix={<TeamOutlined style={{ color: '#006633' }} />}
              valueStyle={{ color: '#006633' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Próximas Partidas"
              value={upcomingMatches.length}
              prefix={<CalendarOutlined style={{ color: '#1677ff' }} />}
              valueStyle={{ color: '#1677ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Melhor Pontuação"
              value={Math.max(0, ...groups.map((g) => g.totalPoints ?? 0))}
              prefix={<TrophyOutlined style={{ color: '#faad14' }} />}
              suffix="pts"
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Cartas Disponíveis"
              value={groups.reduce((acc, g) => {
                let count = 0;
                if (!g.usedDoubleCard) count++;
                if (!g.usedPassCard) count++;
                if (!g.usedFollowCard) count++;
                return acc + count;
              }, 0)}
              prefix={<ThunderboltOutlined style={{ color: '#eb2f96' }} />}
              valueStyle={{ color: '#eb2f96' }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={14}>
          <Card
            title="Meus Grupos"
            extra={<Button type="link" onClick={() => navigate('/groups')}>Ver todos <ArrowRightOutlined /></Button>}
          >
            {groups.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 32 }}>
                <Text type="secondary">Você ainda não participa de nenhum grupo.</Text>
                <br />
                <Button type="primary" style={{ marginTop: 16, background: '#006633' }} onClick={() => navigate('/groups')}>
                  Criar ou entrar em um grupo
                </Button>
              </div>
            ) : (
              <List
                dataSource={groups.slice(0, 4)}
                renderItem={(group) => (
                  <List.Item
                    actions={[
                      <Button key="ranking" size="small" onClick={() => navigate(`/ranking/${group.id}`)}>
                        Ranking
                      </Button>,
                    ]}
                  >
                    <List.Item.Meta
                      title={group.name}
                      description={
                        <span>
                          <Tag color="green">{group._count?.members ?? 0} membros</Tag>
                          <Tag color="blue">{group.totalPoints ?? 0} pts</Tag>
                          {group.isOwner && <Tag color="gold">Dono</Tag>}
                        </span>
                      }
                    />
                  </List.Item>
                )}
              />
            )}
          </Card>
        </Col>

        <Col xs={24} lg={10}>
          <Card
            title="Próximas Partidas"
            extra={<Button type="link" onClick={() => navigate('/matches')}>Ver todas <ArrowRightOutlined /></Button>}
          >
            {upcomingMatches.length === 0 ? (
              <Text type="secondary">Nenhuma partida agendada.</Text>
            ) : (
              <List
                dataSource={upcomingMatches.slice(0, 5)}
                renderItem={(match) => (
                  <List.Item>
                    <div style={{ width: '100%' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Text strong>{match.team1} × {match.team2}</Text>
                        <Button
                          size="small"
                          type="primary"
                          style={{ background: '#006633' }}
                          onClick={() => navigate('/bets')}
                        >
                          Apostar
                        </Button>
                      </div>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        {dayjs(match.matchDate).format('DD/MM/YYYY HH:mm')} — {match.stage}
                      </Text>
                    </div>
                  </List.Item>
                )}
              />
            )}
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default DashboardPage;
