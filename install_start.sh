#!/bin/bash
set -e

echo "Обновление списка пакетов..."
sudo apt update

echo "Установка необходимых пакетов: curl, software-properties-common, ca-certificates, apt-transport-https..."
sudo apt install curl software-properties-common ca-certificates apt-transport-https -y

echo "Добавление ключа Docker..."
wget -O- https://download.docker.com/linux/ubuntu/gpg | gpg --dearmor | sudo tee /etc/apt/keyrings/docker.gpg > /dev/null

echo "Добавление репозитория Docker..."
echo "deb [arch=amd64 signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu jammy stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

echo "Обновление списка пакетов (после добавления репозитория)..."
sudo apt update

echo "Установка Docker CE..."
sudo apt install docker-ce -y

echo "Установка Git..."
sudo apt-get install git -y

echo "Установка Docker Compose..."
sudo apt-get install docker-compose -y

echo "Создание каталога и переход в него..."
mkdir site_code
cd site_code

echo "Клонирование репозитория в директорию aris..."
git clone https://github.com/bangsv/site.git

echo "Все команды выполнены успешно!"