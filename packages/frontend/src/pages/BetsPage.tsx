import { useEffect, useState } from 'react';
import {
  Card, Form, Select, Button, Typography, Divider, message, Tabs,
  List, Tag, Space, Empty, Spin, Alert,
} from 'antd';
import { ThunderboltOutlined, ExperimentOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import api from '../services/api';
import { Match, Group, GroupMember, Bet, SpecialCard, MatchResult } from '../types';
import SpecialCards from '../components/SpecialCards';

const { Title, Text } = Typography;

const cardNames: Record<SpecialCard, string> = {
  DOUBLE: '⚡ Dobro',
  PASS: '🛡️ Passar',
  FOLLOW: '👥 Acompanhar',
};

const BetsPage = () => {
  const [matches, setMatches] = useState<Match[]>([]);
  const [allMatches, setAllMatches] = useState<Match[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [members, setMembers] = useState<GroupMember[]>([]);
  const [myBets, setMyBets] = useState<Bet[]>([]);
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);
  const [selectedCard, setSelectedCard] = useState<SpecialCard | undefined>();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form] = Form.useForm();
  const [simForm] = Form.useForm();
  const [simMatch, setSimMatch] = useState<Match | null>(null);
  const [simulating, setSimulating] = useState(false);

  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const [matchesRes, groupsRes, betsRes] = await Promise.all([
          api.get('/matches'),
          api.get('/groups'),
          api.get('/bets/me'),
        ]);
        const all = matchesRes.data.data as Match[];
        setAllMatches(all);
        setMatches(all.filter((m: Match) => m.status === 'SCHEDULED'));
        setGroups(groupsRes.data.data);
        setMyBets(betsRes.data.data);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleGroupChange = async (groupId: string) => {
    const group = groups.find((g) => g.id === groupId) ?? null;
    setSelectedGroup(group);
    setSelectedCard(undefined);
    form.setFieldValue('followUserId', undefined);

    if (groupId) {
      const { data } = await api.get(`/groups/${groupId}/members`);
      setMembers(data.data);
    }
  };

  const handleCardSelect = (card: SpecialCard | undefined) => {
    setSelectedCard(card);
    if (card !== 'FOLLOW') {
      form.setFieldValue('followUserId', undefined);
    }
  };

  const handleSubmit = async (values: {
    matchId: string;
    groupId: string;
    prediction: MatchResult;
    followUserId?: string;
  }) => {
    setSubmitting(true);
    try {
      await api.post('/bets', {
        ...values,
        specialCard: selectedCard,
      });
      message.success('Aposta registrada com sucesso!');
      form.resetFields();
      setSelectedCard(undefined);
      setSelectedMatch(null);
      const { data } = await api.get('/bets/me');
      setMyBets(data.data);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Erro ao registrar aposta';
      message.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}><Spin size="large" /></div>;

  const scheduledForSim = allMatches.filter((m) => m.status === 'SCHEDULED');

  const handleSimulate = async (values: { matchId: string; groupId: string; result: MatchResult }) => {
    setSimulating(true);
    try {
      await api.patch(`/matches/${values.matchId}/result`, {
        result: values.result,
        groupId: values.groupId,
      });
      const match = allMatches.find((m) => m.id === values.matchId);
      const resultLabel = values.result === 'TEAM1' ? match?.team1 : values.result === 'TEAM2' ? match?.team2 : 'Empate';
      message.success(`Resultado simulado: ${resultLabel} — Pontuações atualizadas!`);
      simForm.resetFields();
      setSimMatch(null);

      // Reload data
      const [matchesRes, betsRes] = await Promise.all([
        api.get('/matches'),
        api.get('/bets/me'),
      ]);
      const all = matchesRes.data.data as Match[];
      setAllMatches(all);
      setMatches(all.filter((m: Match) => m.status === 'SCHEDULED'));
      setMyBets(betsRes.data.data);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Erro ao simular resultado';
      message.error(msg);
    } finally {
      setSimulating(false);
    }
  };

  return (
    <div>
      <Title level={2}>Apostas</Title>

      <Tabs
        items={[
          {
            key: 'new',
            label: 'Nova Aposta',
            children: (
              <Card>
                <Form form={form} layout="vertical" onFinish={handleSubmit}>
                  <Form.Item name="groupId" label="Grupo" rules={[{ required: true, message: 'Selecione um grupo' }]}>
                    <Select placeholder="Selecione seu grupo" onChange={handleGroupChange}>
                      {groups.map((g) => (
                        <Select.Option key={g.id} value={g.id}>{g.name}</Select.Option>
                      ))}
                    </Select>
                  </Form.Item>

                  <Form.Item name="matchId" label="Partida" rules={[{ required: true, message: 'Selecione uma partida' }]}>
                    <Select placeholder="Selecione a partida" onChange={(matchId: string) => {
                      const match = matches.find((m) => m.id === matchId) ?? null;
                      setSelectedMatch(match);
                      form.setFieldValue('prediction', undefined);
                    }}>
                      {matches.map((m) => (
                        <Select.Option key={m.id} value={m.id}>
                          {m.flag1} {m.team1} × {m.team2} {m.flag2} — {dayjs(m.matchDate).format('DD/MM HH:mm')}
                        </Select.Option>
                      ))}
                    </Select>
                  </Form.Item>

                  <Form.Item name="prediction" label="Seu palpite" rules={[{ required: true, message: 'Escolha um palpite' }]}>
                    <Select placeholder="Quem vai vencer?">
                      <Select.Option value="TEAM1">🥇 {selectedMatch ? selectedMatch.team1 : 'Time 1'} vence</Select.Option>
                      <Select.Option value="TEAM2">🥇 {selectedMatch ? selectedMatch.team2 : 'Time 2'} vence</Select.Option>
                      <Select.Option value="DRAW">🤝 Empate</Select.Option>
                    </Select>
                  </Form.Item>

                  {selectedGroup && (
                    <>
                      <Divider>Cartas Especiais (opcional — cada uma só pode ser usada 1x)</Divider>
                      <SpecialCards
                        usedDoubleCard={selectedGroup.usedDoubleCard ?? false}
                        usedPassCard={selectedGroup.usedPassCard ?? false}
                        usedFollowCard={selectedGroup.usedFollowCard ?? false}
                        selectedCard={selectedCard}
                        onSelect={handleCardSelect}
                      />

                      {selectedCard && (
                        <Alert
                          style={{ marginTop: 12 }}
                          type="warning"
                          showIcon
                          message={`Carta "${cardNames[selectedCard]}" selecionada. Esta carta será consumida ao apostar.`}
                        />
                      )}

                      {selectedCard === 'FOLLOW' && (
                        <Form.Item
                          name="followUserId"
                          label="Apostador a acompanhar"
                          style={{ marginTop: 16 }}
                          rules={[{ required: true, message: 'Selecione quem acompanhar' }]}
                        >
                          <Select placeholder="Busque pelo nick do apostador">
                            {members
                              .filter((m) => m.userId !== selectedGroup.ownerId || true)
                              .map((m) => (
                                <Select.Option key={m.userId} value={m.userId}>
                                  {m.user.name} (@{m.user.nickname})
                                </Select.Option>
                              ))}
                          </Select>
                        </Form.Item>
                      )}
                    </>
                  )}

                  <Button
                    type="primary"
                    htmlType="submit"
                    block
                    loading={submitting}
                    icon={<ThunderboltOutlined />}
                    style={{ marginTop: 24, background: '#006633' }}
                  >
                    Registrar Aposta
                  </Button>
                </Form>
              </Card>
            ),
          },
          {
            key: 'history',
            label: `Minhas Apostas (${myBets.length})`,
            children: myBets.length === 0 ? (
              <Empty description="Nenhuma aposta ainda" />
            ) : (
              <List
                dataSource={myBets}
                renderItem={(bet) => (
                  <Card size="small" style={{ marginBottom: 8 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <Text strong>
                          {bet.match?.team1} × {bet.match?.team2}
                        </Text>
                        <br />
                        <Space size={4} style={{ marginTop: 4 }}>
                          <Tag color="blue">
                            {bet.prediction === 'TEAM1' ? `🥇 ${bet.match?.team1 ?? 'Time 1'} vence` :
                             bet.prediction === 'TEAM2' ? `🥇 ${bet.match?.team2 ?? 'Time 2'} vence` :
                             '🤝 Empate'}
                          </Tag>
                          {bet.specialCard && <Tag color="purple">{cardNames[bet.specialCard]}</Tag>}
                          {bet.followUser && (
                            <Tag color="violet">Seguindo: @{bet.followUser.nickname}</Tag>
                          )}
                          <Tag color="default">{bet.group?.name}</Tag>
                        </Space>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        {bet.points !== null && bet.points !== undefined ? (
                          <Tag
                            color={bet.points > 0 ? 'green' : bet.points < 0 ? 'red' : 'default'}
                            style={{ fontSize: 16, padding: '4px 12px' }}
                          >
                            {bet.points > 0 ? '+' : ''}{bet.points} pts
                          </Tag>
                        ) : (
                          <Tag color="default">Aguardando</Tag>
                        )}
                      </div>
                    </div>
                  </Card>
                )}
              />
            ),
          },
          {
            key: 'simulate',
            label: '🧪 Simular Resultado',
            children: (
              <Card>
                <Alert
                  type="info"
                  showIcon
                  style={{ marginBottom: 16 }}
                  message="Simulação de resultado"
                  description="Escolha uma partida e simule qual time venceu. A pontuação de todas as apostas nessa partida será calculada automaticamente, incluindo as cartas especiais."
                />
                <Form form={simForm} layout="vertical" onFinish={handleSimulate}>
                  <Form.Item name="groupId" label="Grupo" rules={[{ required: true, message: 'Selecione o grupo' }]}>
                    <Select placeholder="Selecione o grupo para calcular pontos">
                      {groups.map((g) => (
                        <Select.Option key={g.id} value={g.id}>{g.name}</Select.Option>
                      ))}
                    </Select>
                  </Form.Item>

                  <Form.Item name="matchId" label="Partida" rules={[{ required: true, message: 'Selecione a partida' }]}>
                    <Select placeholder="Selecione a partida para simular" onChange={(matchId: string) => {
                      const match = scheduledForSim.find((m) => m.id === matchId) ?? null;
                      setSimMatch(match);
                      simForm.setFieldValue('result', undefined);
                    }}>
                      {scheduledForSim.map((m) => (
                        <Select.Option key={m.id} value={m.id}>
                          {m.flag1} {m.team1} × {m.team2} {m.flag2} — {dayjs(m.matchDate).format('DD/MM HH:mm')}
                        </Select.Option>
                      ))}
                    </Select>
                  </Form.Item>

                  <Form.Item name="result" label="Resultado simulado" rules={[{ required: true, message: 'Escolha o resultado' }]}>
                    <Select placeholder="Quem venceu?">
                      <Select.Option value="TEAM1">
                        🏆 {simMatch ? simMatch.team1 : 'Time 1'} vence
                      </Select.Option>
                      <Select.Option value="TEAM2">
                        🏆 {simMatch ? simMatch.team2 : 'Time 2'} vence
                      </Select.Option>
                      <Select.Option value="DRAW">🤝 Empate</Select.Option>
                    </Select>
                  </Form.Item>

                  <Button
                    type="primary"
                    htmlType="submit"
                    block
                    loading={simulating}
                    icon={<ExperimentOutlined />}
                    style={{ marginTop: 16, background: '#d4380d' }}
                    danger
                  >
                    Simular Resultado e Calcular Pontos
                  </Button>
                </Form>
              </Card>
            ),
          },
        ]}
      />
    </div>
  );
};

export default BetsPage;
