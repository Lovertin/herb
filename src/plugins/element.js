import Vue from 'vue';
import { 
  Container, 
  Header, 
  Main,
  Aside,
  Menu, 
  MenuItem,
  Select,
  Option,
  Popconfirm,
  Button,
  Icon,
  Input,
  Collapse,
  CollapseItem,
  Drawer,
  Image,
  Row,
  Col,
  Tooltip,
  Slider,
  Descriptions,
  DescriptionsItem,
  Loading,
  Message,
  MessageBox,
  Form,
  FormItem,
  InputNumber
} from "element-ui";

Vue.use(Container);
Vue.use(Header);
Vue.use(Main);
Vue.use(Aside);
Vue.use(Menu);
Vue.use(MenuItem);
Vue.use(Select);
Vue.use(Option);
Vue.use(Popconfirm);
Vue.use(Button);
Vue.use(Icon);
Vue.use(Input);
Vue.use(Collapse);
Vue.use(CollapseItem);
Vue.use(Drawer);
Vue.use(Image);
Vue.use(Row);
Vue.use(Col);
Vue.use(Tooltip);
Vue.use(Slider);
Vue.use(Descriptions);
Vue.use(DescriptionsItem);
Vue.use(Loading);
Vue.use(Form);
Vue.use(FormItem);
Vue.use(InputNumber);

Vue.prototype.$loading = Loading.service;
Vue.prototype.$message = Message;
Vue.prototype.$confirm = MessageBox.confirm;