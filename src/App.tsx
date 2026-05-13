import React, { useState } from "react";
import {
  Layout,
  Typography,
  Form,
  Select,
  Button,
  Card,
  Input,
  InputNumber,
  message,
  Row,
  Col,
  Spin,
  Divider,
  ConfigProvider,
} from "antd";
import { HeartFilled, BookOutlined, SendOutlined } from "@ant-design/icons";
import axios from "axios";
import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import remarkGfm from "remark-gfm";

import "./App.css"; // Nhúng file CSS đã chỉnh sửa

const { Header, Content, Footer } = Layout;
const { Title, Text } = Typography;

const POETRY_TYPES = [
  { value: "Lục bát", label: "Lục bát" },
  { value: "Song thất lục bát", label: "Song thất lục bát" },
  { value: "Thất ngôn bát cú", label: "Thất ngôn bát cú (Cố định 8 câu)" },
  { value: "Thất ngôn tứ tuyệt", label: "Thất ngôn tứ tuyệt (Cố định 4 câu)" },
  { value: "Thơ tự do", label: "Thơ tự do" },
];

const TOPICS = [
  { value: "Quê hương", label: "Quê hương" },
  { value: "Gia đình", label: "Gia đình" },
  { value: "Tình yêu", label: "Tình yêu" },
  { value: "Thất tình", label: "Thất tình" },
  { value: "Thiên nhiên", label: "Thiên nhiên" },
  { value: "Tình bạn", label: "Tình bạn" },
  { value: "Mùa xuân", label: "Mùa xuân" },
  { value: "Khác", label: "Chủ đề khác (Tự nhập)" },
];

const App: React.FC = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState<boolean>(false);
  const [resultPoem, setResultPoem] = useState<string>("");
  const [isCustomTopic, setIsCustomTopic] = useState<boolean>(false);

  const selectedPoetryType = Form.useWatch("poetryType", form);

  const isFixedLengthPoetry =
    selectedPoetryType === "Thất ngôn bát cú" ||
    selectedPoetryType === "Thất ngôn tứ tuyệt";

  const handleTopicChange = (value: string) => {
    setIsCustomTopic(value === "Khác");
  };

  const handleGenerate = async (values: any) => {
    setLoading(true);
    setResultPoem("");

    try {
      const {
        poetryType,
        topic,
        customTopic,
        stanzaCount,
        linesPerStanza,
        additionalNote,
      } = values;

      const finalTopic = topic === "Khác" ? customTopic : topic;
      // Dùng cấu trúc súc tích để tiết kiệm token
      let prompt = `Nhà thơ Việt Nam viết bài "${poetryType}", chủ đề "${finalTopic}".`;

      if (!isFixedLengthPoetry) {
        if (stanzaCount) prompt += ` Gồm ${stanzaCount} khổ.`;
        if (linesPerStanza) prompt += ` Mỗi khổ ${linesPerStanza} câu.`;
      }

      if (additionalNote) prompt += ` Lưu ý: ${additionalNote}.`;

      // Rút gọn quy tắc vần vào một câu lệnh gãy gọn
      prompt += ` Yêu cầu: Đúng luật trắc bằng, nhịp điệu. Gieo vần: Tuyệt đối không lặp lại từ (vần không trùng khớp), khuyến khích dùng vần thông (vần gần giống) để thơ tự nhiên.`;

      const response = await axios.post("https://api.soft.io.vn/test", {
        prompt: prompt,
      });

      if (response.data && response.data.result) {
        setResultPoem(response.data.result);
        message.success({
          content: "Nàng thơ đã viết xong tâm tư của bạn!",
          icon: <HeartFilled style={{ color: "#ff9a9e" }} />,
        });
      } else {
        message.warning("Nàng thơ đang bối rối, xin hãy thử lại.");
      }
    } catch (error) {
      console.error("Error generating poetry:", error);
      message.error("Có lỗi xảy ra khi kết nối. Vui lòng thử lại sau.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ConfigProvider
      theme={{
        token: {
          fontFamily: "'Plus Jakarta Sans', sans-serif", // <--- Đổi font ở đây
          colorPrimary: "#fcb69f",
          borderRadius: 12,
          colorTextBase: "#5c3a21",
        },
      }}
    >
      <Layout className="romantic-bg">
        <Header className="transparent-header">
          <HeartFilled
            style={{
              fontSize: "32px",
              color: "#ff9a9e",
              marginRight: "12px",
              animation: "pulse 2s infinite",
            }}
          />
          <Title
            level={2}
            style={{ margin: 0, color: "#7b435b", fontWeight: 700 }}
          >
            Nàng Thơ AI
          </Title>
        </Header>

        <Content style={{ padding: "30px 20px" }}>
          <Row justify="center">
            <Col xs={24} sm={22} md={18} lg={14} xl={12}>
              <div style={{ textAlign: "center", marginBottom: "24px" }}>
                <Text
                  style={{
                    fontSize: "16px",
                    color: "#7b435b",
                    fontStyle: "italic",
                  }}
                >
                  "Gửi gắm tâm tình vào từng câu chữ..."
                </Text>
              </div>

              <Card
                className="glass-card"
                title={
                  <span style={{ fontSize: "18px", color: "#7b435b" }}>
                    <BookOutlined style={{ marginRight: "8px" }} />
                    Gợi ý cho Nàng Thơ
                  </span>
                }
                bordered={false}
              >
                <Form
                  form={form}
                  layout="vertical"
                  onFinish={handleGenerate}
                  initialValues={{
                    poetryType: "Lục bát",
                    topic: "Tình yêu",
                    stanzaCount: 3,
                    linesPerStanza: 4,
                  }}
                >
                  <Row gutter={16}>
                    <Col xs={24} sm={12}>
                      <Form.Item
                        name="poetryType"
                        label={
                          <span style={{ fontWeight: 500 }}>Thể loại thơ</span>
                        }
                        rules={[
                          {
                            required: true,
                            message: "Vui lòng chọn thể loại!",
                          },
                        ]}
                      >
                        <Select size="large" options={POETRY_TYPES} />
                      </Form.Item>
                    </Col>

                    <Col xs={24} sm={12}>
                      <Form.Item
                        name="topic"
                        label={<span style={{ fontWeight: 500 }}>Chủ đề</span>}
                        rules={[
                          { required: true, message: "Vui lòng chọn chủ đề!" },
                        ]}
                      >
                        <Select
                          size="large"
                          options={TOPICS}
                          onChange={handleTopicChange}
                        />
                      </Form.Item>
                    </Col>
                  </Row>

                  {isCustomTopic && (
                    <Form.Item
                      name="customTopic"
                      label={
                        <span style={{ fontWeight: 500 }}>
                          Nhập chủ đề của bạn
                        </span>
                      }
                      rules={[
                        { required: true, message: "Vui lòng nhập chủ đề!" },
                      ]}
                    >
                      <Input
                        size="large"
                        placeholder="Ví dụ: Cơn mưa chiều nay, Ánh mắt người thương..."
                      />
                    </Form.Item>
                  )}

                  {!isFixedLengthPoetry && (
                    <Row gutter={16}>
                      <Col xs={24} sm={12}>
                        <Form.Item
                          name="stanzaCount"
                          label={
                            <span style={{ fontWeight: 500 }}>
                              Số lượng khổ thơ
                            </span>
                          }
                          rules={[
                            {
                              required: true,
                              message: "Vui lòng nhập số khổ thơ!",
                            },
                          ]}
                        >
                          <InputNumber
                            size="large"
                            min={1}
                            max={10}
                            style={{ width: "100%" }}
                            placeholder="VD: 3 khổ"
                          />
                        </Form.Item>
                      </Col>

                      <Col xs={24} sm={12}>
                        <Form.Item
                          name="linesPerStanza"
                          label={
                            <span style={{ fontWeight: 500 }}>
                              Số câu mỗi khổ
                            </span>
                          }
                          tooltip="Lưu ý: Thơ Lục bát nên nhập số chẵn (2, 4, 6...). Thơ Song thất lục bát luôn mặc định là 4 câu/khổ."
                          rules={[
                            {
                              required: true,
                              message: "Vui lòng nhập số câu mỗi khổ!",
                            },
                          ]}
                        >
                          <InputNumber
                            size="large"
                            min={1}
                            max={20}
                            style={{ width: "100%" }}
                            placeholder="VD: 4 câu"
                          />
                        </Form.Item>
                      </Col>
                    </Row>
                  )}

                  <Form.Item
                    name="additionalNote"
                    label={
                      <span style={{ fontWeight: 500 }}>
                        Vài lời dặn dò thêm (Không bắt buộc)
                      </span>
                    }
                  >
                    <Input.TextArea
                      size="large"
                      rows={3}
                      placeholder="Ví dụ: Mang âm hưởng buồn bã, hoặc hãy nhắc đến nụ cười của em..."
                      style={{ resize: "none" }}
                    />
                  </Form.Item>

                  <Form.Item style={{ marginBottom: 0, marginTop: "20px" }}>
                    <Button
                      className="romantic-btn"
                      htmlType="submit"
                      icon={<SendOutlined />}
                      loading={loading}
                      block
                      size="large"
                    >
                      Bắt Đầu Sáng Tác
                    </Button>
                  </Form.Item>
                </Form>
              </Card>

              {resultPoem && (
                <Divider style={{ borderColor: "rgba(255, 154, 158, 0.4)" }} />
              )}

              <Spin
                spinning={loading}
                tip={
                  <span style={{ color: "#7b435b" }}>
                    Nàng thơ đang say sưa gieo vần...
                  </span>
                }
                size="large"
              >
                {resultPoem && (
                  <Card bordered={false} className="poem-paper">
                    <div className="poem-text">
                      <ReactMarkdown
                        rehypePlugins={[rehypeRaw]}
                        remarkPlugins={[remarkGfm]}
                      >
                        {resultPoem}
                      </ReactMarkdown>
                    </div>
                  </Card>
                )}
              </Spin>
            </Col>
          </Row>
        </Content>

        <Footer
          style={{
            textAlign: "center",
            background: "transparent",
            color: "#7b435b",
            paddingBottom: "30px",
          }}
        >
          <Text style={{ color: "#7b435b" }}>
            Dệt nên bởi những vần thơ © {new Date().getFullYear()} - Nàng Thơ AI
          </Text>
        </Footer>
      </Layout>
    </ConfigProvider>
  );
};

export default App;
